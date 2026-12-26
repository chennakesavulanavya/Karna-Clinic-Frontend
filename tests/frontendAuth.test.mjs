import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  clearAdminAuth,
  clearDoctorAuth,
  getAdminAuthHeaders,
  getAuthHeaders,
  getDoctorAuthHeaders,
  handleUnauthorizedStatus,
  isTokenExpired,
  parseTokenPayload,
} from "../src/utils/authHeaders.js";

function makeToken(subject, role, ttlSeconds) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const raw = `v1|${subject}|${role}|${exp}`;
  const payload = Buffer.from(raw, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  return `${payload}.testsig`;
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

const storage = createMemoryStorage();
globalThis.localStorage = storage;

beforeEach(() => {
  storage.clear();
});

describe("authHeaders — role isolation & token lifecycle", () => {
  it("admin authenticated request uses adminToken and ignores doctor token", () => {
    const adminTok = makeToken("admin:owner", "ADMIN", 3600);
    const doctorTok = makeToken("7", "DOCTOR", 3600);
    storage.setItem("adminToken", adminTok);
    storage.setItem("doctor", JSON.stringify({ doctorId: 7, token: doctorTok }));

    assert.deepEqual(getAdminAuthHeaders(), { Authorization: `Bearer ${adminTok}` });
    assert.deepEqual(getDoctorAuthHeaders(), { Authorization: `Bearer ${doctorTok}` });
  });

  it("doctor token never satisfies admin-only requests", () => {
    const doctorTok = makeToken("7", "DOCTOR", 3600);
    storage.setItem("doctor", JSON.stringify({ doctorId: 7, token: doctorTok }));

    assert.deepEqual(getAdminAuthHeaders(), {});
  });

  it("rejects DOCTOR-role token mistakenly stored under adminToken", () => {
    const doctorTok = makeToken("7", "DOCTOR", 3600);
    storage.setItem("adminToken", doctorTok);

    assert.deepEqual(getAdminAuthHeaders(), {});
  });

  it("missing token returns empty headers (never sends Bearer null)", () => {
    assert.deepEqual(getAdminAuthHeaders(), {});
    assert.deepEqual(getDoctorAuthHeaders(), {});
    assert.deepEqual(getAuthHeaders("any"), {});
  });

  it("expired admin token is cleared automatically and never sent", () => {
    const expired = makeToken("admin:owner", "ADMIN", -60);
    storage.setItem("adminToken", expired);
    storage.setItem("adminLoggedIn", "true");

    assert.equal(isTokenExpired(expired), true);
    assert.deepEqual(getAdminAuthHeaders(), {});
    assert.equal(storage.getItem("adminToken"), null);
    assert.equal(storage.getItem("adminLoggedIn"), null);
  });

  it("expired doctor token is cleared automatically without clearing admin session", () => {
    const adminTok = makeToken("admin:owner", "ADMIN", 3600);
    const expiredDoc = makeToken("7", "DOCTOR", -120);
    storage.setItem("adminToken", adminTok);
    storage.setItem("doctor", JSON.stringify({ doctorId: 7, token: expiredDoc }));

    assert.deepEqual(getDoctorAuthHeaders(), {});
    assert.equal(storage.getItem("doctor"), null);
    assert.equal(storage.getItem("adminToken"), adminTok);
  });

  it("handleUnauthorizedStatus clears only the scoped session on HTTP 401", () => {
    const adminTok = makeToken("admin:owner", "ADMIN", 3600);
    const doctorTok = makeToken("7", "DOCTOR", 3600);
    storage.setItem("adminToken", adminTok);
    storage.setItem("adminLoggedIn", "true");
    storage.setItem("doctor", JSON.stringify({ doctorId: 7, token: doctorTok }));

    handleUnauthorizedStatus(403, "admin");
    assert.equal(storage.getItem("adminToken"), adminTok);

    handleUnauthorizedStatus(401, "admin");
    assert.equal(storage.getItem("adminToken"), null);
    assert.equal(storage.getItem("adminLoggedIn"), null);
    assert.ok(storage.getItem("doctor"));

    handleUnauthorizedStatus(401, "doctor");
    assert.equal(storage.getItem("doctor"), null);
  });

  it("parses valid backend token payload without exposing secrets", () => {
    const tok = makeToken("42", "DOCTOR", 3600);
    const parsed = parseTokenPayload(tok);
    assert.equal(parsed.version, "v1");
    assert.equal(parsed.subject, "42");
    assert.equal(parsed.role, "DOCTOR");
    assert.equal(isTokenExpired(tok), false);
    assert.equal(parseTokenPayload("invalid-token"), null);
  });

  it("parses v2 token payload with iss, aud, and jti claims", () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const raw = `v2|karna-clinic-api|karna-clinic-portal|jti-1234|9|DOCTOR|${exp}`;
    const b64 = Buffer.from(raw, "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const v2Token = `${b64}.sig`;
    const parsed = parseTokenPayload(v2Token);
    assert.equal(parsed.version, "v2");
    assert.equal(parsed.issuer, "karna-clinic-api");
    assert.equal(parsed.audience, "karna-clinic-portal");
    assert.equal(parsed.jti, "jti-1234");
    assert.equal(parsed.subject, "9");
    assert.equal(parsed.role, "DOCTOR");
    assert.equal(isTokenExpired(v2Token), false);
  });

  it("clearAdminAuth and clearDoctorAuth stay strictly isolated", () => {
    storage.setItem("adminToken", "a.b");
    storage.setItem("doctor", JSON.stringify({ doctorId: 1, token: "c.d" }));
    clearAdminAuth();
    assert.equal(storage.getItem("adminToken"), null);
    assert.ok(storage.getItem("doctor"));
    clearDoctorAuth();
    assert.equal(storage.getItem("doctor"), null);
  });
});

describe("public vs protected header behavior", () => {
  it("shared scope prefers admin token, then falls back to doctor token", () => {
    const adminTok = makeToken("admin:owner", "ADMIN", 3600);
    const doctorTok = makeToken("7", "DOCTOR", 3600);
    storage.setItem("doctor", JSON.stringify({ doctorId: 7, token: doctorTok }));
    assert.deepEqual(getAuthHeaders("any"), { Authorization: `Bearer ${doctorTok}` });

    storage.setItem("adminToken", adminTok);
    assert.deepEqual(getAuthHeaders("any"), { Authorization: `Bearer ${adminTok}` });
  });
});
