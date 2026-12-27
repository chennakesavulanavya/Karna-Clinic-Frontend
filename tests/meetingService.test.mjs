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

async function loadMeetingService() {
  const srcPath = path.resolve("src/services/meetingService.js");
  let code = fs.readFileSync(srcPath, "utf8");
  const authUrl = new URL("../src/utils/authHeaders.js", import.meta.url).href;
  code = code
    .replace('"@/utils/authHeaders"', JSON.stringify(authUrl))
    .replaceAll("import.meta.env.VITE_API_BASE_URL", '"https://api.example.test"');
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  return await import(dataUrl);
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

const storage = createMemoryStorage();
globalThis.localStorage = storage;

beforeEach(() => {
  storage.clear();
});

describe("Google Meet frontend contract & Jitsi removal", () => {
  it("accepts genuine Google Meet HTTPS URLs and rejects Jitsi/invalid URLs", async () => {
    const svc = await loadMeetingService();

    assert.equal(svc.isValidGoogleMeetUrl("https://meet.google.com/abc-defg-hij"), true);
    assert.equal(svc.isValidGoogleMeetUrl("  https://meet.google.com/xyz-uvwx-rst  "), true);

    assert.equal(svc.isValidGoogleMeetUrl("https://meet.jit.si/KarnaClinic-KC-1"), false);
    assert.equal(svc.isValidGoogleMeetUrl("http://meet.google.com/abc-defg-hij"), false);
    assert.equal(svc.isValidGoogleMeetUrl("https://meet.google.com/"), false);
    assert.equal(svc.isValidGoogleMeetUrl("https://meet.google.com/bad link"), false);
    assert.equal(svc.isValidGoogleMeetUrl("https://meet.google.com/bad\nlink"), false);
    assert.equal(svc.isValidGoogleMeetUrl("https://evil.example/meet.google.com/abc"), false);
    assert.equal(svc.isValidGoogleMeetUrl("javascript:alert(1)"), false);
    assert.equal(svc.isValidGoogleMeetUrl(""), false);
    assert.equal(svc.isValidGoogleMeetUrl(null), false);
  });

  it("evaluates joinable status strictly from READY state and valid URL/flag", async () => {
    const svc = await loadMeetingService();

    assert.equal(
      svc.hasJoinableGoogleMeet({ meetingStatus: "READY", canJoinMeeting: true }),
      true,
    );
    assert.equal(
      svc.hasJoinableGoogleMeet({
        meetingStatus: "READY",
        meetingLink: "https://meet.google.com/abc-defg-hij",
      }),
      true,
    );
    assert.equal(
      svc.hasJoinableGoogleMeet({
        meetingStatus: "READY",
        meetingLink: "https://meet.jit.si/KarnaClinic-KC-1",
      }),
      false,
    );
    assert.equal(
      svc.hasJoinableGoogleMeet({
        meetingStatus: "PENDING",
        meetingLink: "https://meet.google.com/abc-defg-hij",
      }),
      false,
    );
    assert.equal(
      svc.hasJoinableGoogleMeet({
        meetingStatus: "CANCELLED",
        canJoinMeeting: true,
      }),
      false,
    );
  });

  it("maps every meeting lifecycle status to clear Google Meet UI metadata", async () => {
    const svc = await loadMeetingService();

    assert.equal(
      svc.getMeetingStatusMeta({ meetingStatus: "READY", canJoinMeeting: true }).label,
      "Google Meet Ready",
    );
    assert.equal(
      svc.getMeetingStatusMeta({ meetingStatus: "PENDING" }).label,
      "Preparing Google Meet",
    );
    assert.equal(
      svc.getMeetingStatusMeta({ meetingStatus: "IN_PROGRESS" }).canJoin,
      false,
    );
    assert.equal(
      svc.getMeetingStatusMeta({ meetingStatus: "FAILED" }).label,
      "Meeting Link Pending Retry",
    );
    assert.equal(
      svc.getMeetingStatusMeta({ meetingStatus: "FAILED_PERMANENT" }).label,
      "Meeting Link Requires Support",
    );
    assert.equal(
      svc.getMeetingStatusMeta({ meetingStatus: "CANCELLED" }).label,
      "Consultation Cancelled",
    );
    assert.equal(
      svc.getMeetingStatusMeta({ meetingStatus: "NOT_REQUIRED" }).canJoin,
      false,
    );
  });

  it("getAuthorizedMeetingLink omits Bearer token for patient capability token and rejects Jitsi responses", async () => {
    const svc = await loadMeetingService();
    const calls = [];
    const originalFetch = globalThis.fetch;

    try {
      const adminTok = makeToken("admin:owner", "ADMIN");
      storage.setItem("adminToken", adminTok);

      globalThis.fetch = async (url, init = {}) => {
        calls.push({ url, init });
        return {
          ok: true,
          status: 200,
          json: async () => ({
            appointmentId: "KC-TEST1",
            meetingProvider: "GOOGLE_MEET",
            meetingStatus: "READY",
            meetingLink: "https://meet.google.com/abc-defg-hij",
          }),
        };
      };

      const patientAccess = await svc.getAuthorizedMeetingLink(42, "cap.tok");
      assert.equal(patientAccess.meetingLink, "https://meet.google.com/abc-defg-hij");
      assert.equal(
        calls[0].url,
        "https://api.example.test/api/appointments/42/meeting?token=cap.tok",
      );
      assert.deepEqual(calls[0].init.headers, {});

      await svc.getAuthorizedMeetingLink(42);
      assert.equal(
        calls[1].url,
        "https://api.example.test/api/appointments/42/meeting",
      );
      assert.deepEqual(calls[1].init.headers, { Authorization: `Bearer ${adminTok}` });

      globalThis.fetch = async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          meetingStatus: "READY",
          meetingLink: "https://meet.jit.si/KarnaClinic-KC-BAD",
        }),
      });
      await assert.rejects(() => svc.getAuthorizedMeetingLink(42, "cap.tok"), /not ready/i);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("routes admin meeting retry and reschedule calls with exact methods and auth headers", async () => {
    const svc = await loadMeetingService();
    const calls = [];
    const originalFetch = globalThis.fetch;

    try {
      const adminTok = makeToken("admin:owner", "ADMIN");
      storage.setItem("adminToken", adminTok);

      globalThis.fetch = async (url, init = {}) => {
        calls.push({ url, init });
        return {
          ok: true,
          status: 200,
          json: async () => ({ meetingStatus: "READY" }),
        };
      };

      await svc.retryMeetingProvisioning(99);
      assert.equal(calls[0].url, "https://api.example.test/api/appointments/99/meeting/retry");
      assert.equal(calls[0].init.method, "POST");
      assert.deepEqual(calls[0].init.headers, { Authorization: `Bearer ${adminTok}` });

      await svc.rescheduleAppointment(99, { appointmentDate: "2026-12-30", slot: "10:00 AM" });
      assert.equal(calls[1].url, "https://api.example.test/api/appointments/99/reschedule");
      assert.equal(calls[1].init.method, "PUT");
      assert.equal(calls[1].init.headers.Authorization, `Bearer ${adminTok}`);
      assert.equal(calls[1].init.headers["Content-Type"], "application/json");
      assert.deepEqual(JSON.parse(calls[1].init.body), {
        appointmentDate: "2026-12-30",
        slot: "10:00 AM",
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("fetchMeetingStatus handles 200 READY and 409 non-ready without sending Bearer for patient token", async () => {
    const svc = await loadMeetingService();
    const calls = [];
    const originalFetch = globalThis.fetch;

    try {
      storage.setItem("adminToken", makeToken("admin:owner", "ADMIN"));

      globalThis.fetch = async (url, init = {}) => {
        calls.push({ url, init });
        return {
          ok: false,
          status: 409,
          json: async () => ({
            appointmentId: "KC-PEND",
            meetingProvider: "GOOGLE_MEET",
            meetingStatus: "FAILED_PERMANENT",
            meetingLink: null,
          }),
        };
      };

      const pending = await svc.fetchMeetingStatus(55, "cap.tok");
      assert.equal(pending.meetingStatus, "FAILED_PERMANENT");
      assert.equal(pending.canJoinMeeting, false);
      assert.deepEqual(calls[0].init.headers, {});

      globalThis.fetch = async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          appointmentId: "KC-PEND",
          meetingProvider: "GOOGLE_MEET",
          meetingStatus: "READY",
          meetingLink: "https://meet.google.com/abc-defg-hij",
        }),
      });

      const ready = await svc.fetchMeetingStatus(55, "cap.tok");
      assert.equal(ready.meetingStatus, "READY");
      assert.equal(ready.canJoinMeeting, true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("allows admin retry on FAILED_PERMANENT and refreshes status on AppointmentSuccess", () => {
    const actionSrc = fs.readFileSync(
      path.resolve("src/components/meeting/MeetingStatusAction.jsx"),
      "utf8",
    );
    assert.match(actionSrc, /meta\.status === "FAILED_PERMANENT"/);

    const successSrc = fs.readFileSync(
      path.resolve("src/pages/Success/AppointmentSuccess.jsx"),
      "utf8",
    );
    assert.match(successSrc, /fetchMeetingStatus\(/);
    assert.match(successSrc, /delete updated\.meetingLink/);
  });

  it("contains zero Jitsi references across frontend src/ files", () => {
    const srcFiles = walkFiles(path.resolve("src"));
    const matches = [];
    for (const file of srcFiles) {
      const text = fs.readFileSync(file, "utf8");
      if (/jitsi|jit\.si|8x8\.vc/i.test(text)) {
        matches.push(path.relative(process.cwd(), file));
      }
    }
    assert.deepEqual(matches, []);
  });
});
