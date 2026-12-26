import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, it } from "node:test";
import {
  clearAdminAuth,
  clearDoctorAuth,
  hasValidAdminSession,
  hasValidDoctorSession,
  isDesignatedAdminDoctorResponse,
} from "../src/utils/authHeaders.js";

function makeV2Token(subject, role, ttlSeconds = 3600) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const raw = `v2|karna-clinic-api|karna-clinic-portal|jti-test|${subject}|${role}|${exp}`;
  const b64 = Buffer.from(raw, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  return `${b64}.testsig`;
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

describe("Phase 3.5.43 — route guard helpers & designated admin validation", () => {
  it("hasValidAdminSession rejects forged flag, missing token, expired token, and DOCTOR token", () => {
    storage.setItem("adminLoggedIn", "true");
    assert.equal(hasValidAdminSession(), false);
    assert.equal(storage.getItem("adminLoggedIn"), null);

    storage.setItem("adminToken", makeV2Token("1", "ADMIN", -60));
    storage.setItem("adminLoggedIn", "true");
    assert.equal(hasValidAdminSession(), false);
    assert.equal(storage.getItem("adminToken"), null);
    assert.equal(storage.getItem("adminLoggedIn"), null);

    storage.setItem("adminToken", makeV2Token("2", "DOCTOR", 3600));
    storage.setItem("adminLoggedIn", "true");
    assert.equal(hasValidAdminSession(), false);
    assert.equal(storage.getItem("adminToken"), null);

    storage.setItem("adminToken", makeV2Token("1", "ADMIN", 3600));
    storage.setItem("adminLoggedIn", "true");
    assert.equal(hasValidAdminSession(), true);
  });

  it("hasValidDoctorSession allows ordinary DOCTOR and designated ADMIN doctor with valid token", () => {
    storage.setItem(
      "doctor",
      JSON.stringify({ doctorId: 2, role: "DOCTOR", token: makeV2Token("2", "DOCTOR", 3600) }),
    );
    assert.equal(hasValidDoctorSession(), true);

    storage.setItem(
      "doctor",
      JSON.stringify({ doctorId: 1, role: "ADMIN", isAdmin: true, token: makeV2Token("1", "ADMIN", 3600) }),
    );
    assert.equal(hasValidDoctorSession(), true);
  });

  it("hasValidDoctorSession rejects missing, expired, malformed, or unexpected-role sessions", () => {
    assert.equal(hasValidDoctorSession(), false);

    storage.setItem("doctor", JSON.stringify({ doctorId: 2, role: "DOCTOR" }));
    assert.equal(hasValidDoctorSession(), false);
    assert.equal(storage.getItem("doctor"), null);

    storage.setItem(
      "doctor",
      JSON.stringify({ doctorId: 1, role: "ADMIN", token: makeV2Token("1", "ADMIN", -10) }),
    );
    assert.equal(hasValidDoctorSession(), false);
    assert.equal(storage.getItem("doctor"), null);

    storage.setItem(
      "doctor",
      JSON.stringify({ doctorId: 9, role: "PATIENT", token: makeV2Token("9", "DOCTOR", 3600) }),
    );
    assert.equal(hasValidDoctorSession(), false);
    assert.equal(storage.getItem("doctor"), null);

    storage.setItem("doctor", "{corrupt-json");
    assert.equal(hasValidDoctorSession(), false);
    assert.equal(storage.getItem("doctor"), null);
  });

  it("isDesignatedAdminDoctorResponse enforces role=ADMIN, isAdmin=true, numeric subject match, and expiry", () => {
    const validAdminTok = makeV2Token("1", "ADMIN", 3600);
    assert.equal(
      isDesignatedAdminDoctorResponse({ doctorId: 1, role: "ADMIN", isAdmin: true, token: validAdminTok }),
      true,
    );
    // Reject ordinary doctor
    assert.equal(
      isDesignatedAdminDoctorResponse({ doctorId: 2, role: "DOCTOR", isAdmin: false, token: makeV2Token("2", "DOCTOR", 3600) }),
      false,
    );
    // Reject role=ADMIN without isAdmin=true
    assert.equal(
      isDesignatedAdminDoctorResponse({ doctorId: 3, role: "ADMIN", isAdmin: false, token: makeV2Token("3", "ADMIN", 3600) }),
      false,
    );
    // Reject legacy admin:<stamp> subject
    assert.equal(
      isDesignatedAdminDoctorResponse({ doctorId: 1, role: "ADMIN", isAdmin: true, token: makeV2Token("admin:legacy:stamp", "ADMIN", 3600) }),
      false,
    );
    // Reject subject mismatch
    assert.equal(
      isDesignatedAdminDoctorResponse({ doctorId: 99, role: "ADMIN", isAdmin: true, token: validAdminTok }),
      false,
    );
    // Reject expired token
    assert.equal(
      isDesignatedAdminDoctorResponse({ doctorId: 1, role: "ADMIN", isAdmin: true, token: makeV2Token("1", "ADMIN", -30) }),
      false,
    );
  });

  it("clearAdminAuth and clearDoctorAuth log out cleanly without cross-clearing", () => {
    storage.setItem("adminToken", makeV2Token("1", "ADMIN", 3600));
    storage.setItem("adminLoggedIn", "true");
    storage.setItem(
      "doctor",
      JSON.stringify({ doctorId: 1, role: "ADMIN", token: makeV2Token("1", "ADMIN", 3600) }),
    );
    clearAdminAuth();
    assert.equal(hasValidAdminSession(), false);
    assert.equal(hasValidDoctorSession(), true);
    clearDoctorAuth();
    assert.equal(hasValidDoctorSession(), false);
  });

  it("UI guards and AdminLogin wire the new helpers with no hardcoded identities", () => {
    const root = process.cwd();
    const adminLogin = fs.readFileSync(path.join(root, "src/pages/Admin/AdminLogin.jsx"), "utf8");
    const adminGuard = fs.readFileSync(path.join(root, "src/pages/Admin/AdminProtectedRoute.jsx"), "utf8");
    const doctorGuard = fs.readFileSync(path.join(root, "src/pages/Doctor/DoctorProtectedRoute.jsx"), "utf8");
    const adminLayout = fs.readFileSync(path.join(root, "src/layouts/AdminLayout.jsx"), "utf8");

    assert.match(adminLogin, /useState\("doctor-admin"\)/);
    assert.match(adminLogin, /isDesignatedAdminDoctorResponse/);
    assert.match(adminLogin, /doctorLogin/);
    assert.doesNotMatch(adminLogin, /Sravanthi|Niveditha|@karnaclinic/i);
    assert.match(adminGuard, /hasValidAdminSession/);
    assert.match(doctorGuard, /hasValidDoctorSession/);
    assert.match(adminLayout, /clearAdminAuth/);
  });
});
