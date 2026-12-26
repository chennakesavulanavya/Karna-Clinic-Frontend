import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, it } from "node:test";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

function makeToken(subject, role, ttlSeconds = 3600) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const raw = `v1|${subject}|${role}|${exp}`;
  const payload = Buffer.from(raw, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  return `${payload}.testsig`;
}

async function loadGoogleCalendarService() {
  const srcPath = path.resolve("src/services/googleCalendarService.js");
  let code = fs.readFileSync(srcPath, "utf8");
  const authUrl = new URL("../src/utils/authHeaders.js", import.meta.url).href;
  code = code
    .replace('"@/utils/authHeaders"', JSON.stringify(authUrl))
    .replaceAll("import.meta.env.VITE_API_BASE_URL", '"https://api.example.test"');
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  return await import(dataUrl);
}

const storage = createMemoryStorage();
globalThis.localStorage = storage;

beforeEach(() => {
  storage.clear();
});

describe("Phase 3.5.42 — googleCalendarService admin OAuth contract", () => {
  it("validates Google OAuth consent URLs strictly", async () => {
    const svc = await loadGoogleCalendarService();

    assert.equal(
      svc.isValidGoogleAuthUrl("https://accounts.google.com/o/oauth2/v2/auth?client_id=x&state=y"),
      true,
    );
    assert.equal(svc.isValidGoogleAuthUrl("https://evil.example/o/oauth2/v2/auth?x=1"), false);
    assert.equal(svc.isValidGoogleAuthUrl("http://accounts.google.com/o/oauth2/v2/auth?x=1"), false);
    assert.equal(svc.isValidGoogleAuthUrl("javascript:alert(1)"), false);
    assert.equal(svc.isValidGoogleAuthUrl("https://accounts.google.com/o/oauth2/v2/auth?a=1 2"), false);
    assert.equal(svc.isValidGoogleAuthUrl(""), false);
  });

  it("parses callback query params safely without echoing untrusted text", async () => {
    const svc = await loadGoogleCalendarService();

    assert.equal(svc.parseGoogleCalendarCallbackParams(""), null);
    assert.equal(svc.parseGoogleCalendarCallbackParams("?foo=bar"), null);

    const ok = svc.parseGoogleCalendarCallbackParams("?googleCalendar=connected");
    assert.equal(ok.type, "success");
    assert.match(ok.message, /connected successfully/i);

    const denied = svc.parseGoogleCalendarCallbackParams("?googleCalendar=error&reason=ACCESS_DENIED");
    assert.equal(denied.type, "error");
    assert.equal(denied.code, "ACCESS_DENIED");

    const expired = svc.parseGoogleCalendarCallbackParams("?googleCalendar=error&reason=EXPIRED_OAUTH_STATE");
    assert.equal(expired.code, "EXPIRED_OAUTH_STATE");

    const unknown = svc.parseGoogleCalendarCallbackParams(
      "?googleCalendar=error&reason=%3Cscript%3Ealert(1)%3C/script%3E",
    );
    assert.equal(unknown.type, "error");
    assert.equal(unknown.code, "OAUTH_FAILED");
    assert.doesNotMatch(unknown.message, /script/i);
  });

  it("sends admin Bearer headers only and rejects doctor token or invalid auth URL", async () => {
    const svc = await loadGoogleCalendarService();
    const calls = [];
    const originalFetch = globalThis.fetch;

    try {
      const adminTok = makeToken("1", "ADMIN");
      const doctorTok = makeToken("2", "DOCTOR");
      storage.setItem("adminToken", adminTok);
      storage.setItem("doctor", JSON.stringify({ doctorId: 2, token: doctorTok }));

      globalThis.fetch = async (url, init = {}) => {
        calls.push({ url, init });
        if (url.endsWith("/status")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ connected: false, status: "DISCONNECTED" }),
          };
        }
        if (url.endsWith("/authorize")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth?client_id=abc&state=xyz",
            }),
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ status: "DISCONNECTED", remoteRevoked: true }),
        };
      };

      const st = await svc.getGoogleCalendarStatus();
      assert.equal(st.connected, false);
      assert.equal(calls[0].url, "https://api.example.test/api/admin/google/oauth/status");
      assert.deepEqual(calls[0].init.headers, { Authorization: `Bearer ${adminTok}` });

      const authUrl = await svc.getGoogleCalendarAuthorizeUrl();
      assert.ok(authUrl.startsWith("https://accounts.google.com/o/oauth2/v2/auth?"));
      assert.deepEqual(calls[1].init.headers, { Authorization: `Bearer ${adminTok}` });

      const disc = await svc.disconnectGoogleCalendar();
      assert.equal(disc.status, "DISCONNECTED");
      assert.equal(calls[2].init.method, "POST");
      assert.deepEqual(calls[2].init.headers, { Authorization: `Bearer ${adminTok}` });

      // Clears expired/unauthorized admin session on 401.
      globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
      await assert.rejects(() => svc.getGoogleCalendarStatus(), /Admin authentication required/i);
      assert.equal(storage.getItem("adminToken"), null);

      // Doctor token alone never satisfies admin Authorization header.
      globalThis.fetch = async (url, init = {}) => {
        calls.push({ url, init });
        return {
          ok: true,
          status: 200,
          json: async () => ({ authorizationUrl: "https://evil.example/fake" }),
        };
      };
      await assert.rejects(() => svc.getGoogleCalendarAuthorizeUrl(), /invalid Google authorization URL/i);
      assert.deepEqual(calls[3].init.headers, {});
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("formats UTC connectedAt timestamps accurately across UTC, Asia/Kolkata, and America/New_York", async () => {
    const svc = await loadGoogleCalendarService();

    // Unambiguous UTC ISO-8601 instant: 08:00 UTC = 13:30 IST = 03:00 EST.
    assert.match(svc.formatConnectedAtTimestamp("2026-12-26T08:00:00Z", "UTC", "en-GB"), /26 Dec 2026.*08:00/i);
    assert.match(svc.formatConnectedAtTimestamp("2026-12-26T08:00:00Z", "Asia/Kolkata", "en-GB"), /26 Dec 2026.*13:30|26 Dec 2026.*01:30\s*pm/i);
    assert.match(svc.formatConnectedAtTimestamp("2026-12-26T08:00:00Z", "America/New_York", "en-GB"), /26 Dec 2026.*03:00/i);

    // Legacy bare LocalDateTime without Z must still be treated as UTC, never local time.
    assert.match(svc.formatConnectedAtTimestamp("2026-12-26T08:00:00", "Asia/Kolkata", "en-GB"), /26 Dec 2026.*13:30|26 Dec 2026.*01:30\s*pm/i);
    // Explicit offset (+05:30) is preserved accurately.
    assert.match(svc.formatConnectedAtTimestamp("2026-12-26T13:30:00+05:30", "UTC", "en-GB"), /26 Dec 2026.*08:00/i);

    assert.equal(svc.formatConnectedAtTimestamp(null), "-");
    assert.equal(svc.formatConnectedAtTimestamp(""), "-");
  });

  it("contains zero Google OAuth secrets or raw token keys and enforces fail-closed controls", () => {
    for (const rel of [
      "src/services/googleCalendarService.js",
      "src/components/admin/GoogleCalendarCard.jsx",
    ]) {
      const text = fs.readFileSync(path.resolve(rel), "utf8");
      assert.doesNotMatch(text, /GOOGLE_CLIENT_SECRET|encryptedRefreshToken|encrypted_refresh_token|client_secret|access_token/i);
    }
    const cardText = fs.readFileSync(path.resolve("src/components/admin/GoogleCalendarCard.jsx"), "utf8");
    assert.match(cardText, /canManageConnection\s*===\s*true/);
    assert.match(cardText, /role=\{banner\.type === "error" \? "alert" : "status"\}/);
  });
});
