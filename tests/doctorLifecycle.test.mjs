import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

async function loadDoctorServiceWithMockAxios(calls) {
  const srcPath = path.resolve("src/services/doctorService.js");
  let code = fs.readFileSync(srcPath, "utf8");
  const authUrl = new URL("../src/utils/authHeaders.js", import.meta.url).href;

  // Replace Vite env and axios import with an in-memory mock capturing URL/method/payload.
  const axiosMock = `
    const __makeClient = (kind) => ({
      interceptors: { request: { use: () => {} }, response: { use: () => {} } },
      get: async (url) => { globalThis.__phase3512AxiosCalls.push({ kind, method: "GET", url }); return { data: { ok: true } }; },
      post: async (url, body) => { globalThis.__phase3512AxiosCalls.push({ kind, method: "POST", url, body }); return { data: { ok: true } }; },
      put: async (url, body) => { globalThis.__phase3512AxiosCalls.push({ kind, method: "PUT", url, body }); return { data: { ok: true } }; },
      delete: async (url) => { globalThis.__phase3512AxiosCalls.push({ kind, method: "DELETE", url }); return { data: "" }; },
    });
    const axios = { create: () => __makeClient(!globalThis.__createdPublic ? ((globalThis.__createdPublic = true), "public") : "admin") };
  `;

  globalThis.__phase3512AxiosCalls = calls;
  globalThis.__createdPublic = false;
  code = code
    .replace('import axios from "axios";', axiosMock)
    .replace('"@/utils/authHeaders"', JSON.stringify(authUrl))
    .replaceAll("import.meta.env.VITE_API_BASE_URL", '"https://api.example.test"');

  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  return await import(dataUrl);
}

describe("Phase 3.5.12 — doctorService lifecycle & error formatting", () => {
  it("extractApiErrorMessage safely formats JSON, string, and fallback errors without [object Object]", async () => {
    const svc = await loadDoctorServiceWithMockAxios([]);

    assert.equal(
      svc.extractApiErrorMessage({
        response: {
          status: 409,
          data: {
            error: "DOCTOR_HAS_RECORDS",
            message: "Cannot delete doctor because existing appointments reference this doctor.",
          },
        },
      }),
      "Cannot delete doctor because existing appointments reference this doctor.",
    );

    assert.equal(
      svc.extractApiErrorMessage({ response: { status: 400, data: "Plain error text" } }),
      "Plain error text",
    );

    const noMsg = svc.extractApiErrorMessage(
      { response: { status: 500, data: { error: "INTERNAL_SERVER_ERROR" } } },
      "Fallback error",
    );
    assert.equal(noMsg, "Fallback error");
    assert.ok(!noMsg.includes("[object Object]"));
  });

  it("routes lifecycle & reassignment endpoints through adminApi with exact paths and payloads", async () => {
    const calls = [];
    const svc = await loadDoctorServiceWithMockAxios(calls);

    await svc.setDoctorActive(7, false);
    await svc.getDoctorUpcomingAppointments(7);
    await svc.getPendingReassignments();
    await svc.reassignAppointment(42, { targetDoctorId: 3, reason: "Leave cover" });
    await svc.getPublicDoctors();

    assert.deepEqual(calls[0], {
      kind: "admin",
      method: "PUT",
      url: "/api/doctors/admin/7/active",
      body: { active: false },
    });
    assert.deepEqual(calls[1], {
      kind: "admin",
      method: "GET",
      url: "/api/admin/consultations/doctors/7/upcoming-appointments",
    });
    assert.deepEqual(calls[2], {
      kind: "admin",
      method: "GET",
      url: "/api/admin/consultations/pending-reassignments",
    });
    assert.deepEqual(calls[3], {
      kind: "admin",
      method: "POST",
      url: "/api/admin/consultations/appointments/42/reassign",
      body: { targetDoctorId: 3, reason: "Leave cover" },
    });
    assert.deepEqual(calls[4], {
      kind: "public",
      method: "GET",
      url: "/api/doctors/public",
    });
  });

  it("ManageDoctors.jsx separates Account Active / Accepting Bookings / Deactivated and avoids raw alert(error?.response?.data)", () => {
    const jsx = fs.readFileSync(path.resolve("src/pages/Admin/ManageDoctors.jsx"), "utf8");
    assert.ok(jsx.includes('label="Account Active"'));
    assert.ok(jsx.includes('label="Accepting Bookings"'));
    assert.ok(jsx.includes('label="Deactivated"'));
    assert.ok(jsx.includes("Review Appointments"));
    assert.ok(jsx.includes("Confirm Reassignment"));
    assert.ok(jsx.includes("Leave for Admin Handling"));
    assert.ok(jsx.includes("extractApiErrorMessage"));
    assert.ok(!jsx.includes("alert(error?.response?.data"));
  });

  it("Phase 3.5.14: protects designated admin, confirms deactivation, prevents inactive available=true, and handles null phone safely", () => {
    const jsx = fs.readFileSync(path.resolve("src/pages/Admin/ManageDoctors.jsx"), "utf8");
    assert.ok(jsx.includes("Designated Admin"));
    assert.ok(jsx.includes("disabled={isAccountActive && Boolean(doctor.isAdmin)}"));
    assert.ok(jsx.includes("Deactivate Doctor Account"));
    assert.ok(jsx.includes("Confirm Deactivation"));
    assert.ok(jsx.includes("available: isEditingInactive ? false : formData.available"));
    assert.ok(jsx.includes("expectedPreviousDoctorId: item.currentDoctorId"));
    assert.ok(jsx.includes("patientEmailNotifyStatus"));
    assert.ok(jsx.includes("doctorWhatsappNotifyStatus"));
    assert.ok(jsx.includes('phone: doctor.phone?.trim() || ""'));
    assert.ok(jsx.includes("(formData.phone || \"\").trim() || null"));
    assert.ok(!jsx.includes("phone: doctor.phone?.trim() || null"));

    // Verify nullable/blank phone normalization behavior directly.
    const normalizeForForm = (phone) => phone?.trim() || "";
    const normalizeForApi = (phone) => (phone || "").trim() || null;
    assert.equal(normalizeForForm(null), "");
    assert.equal(normalizeForForm(undefined), "");
    assert.equal(normalizeForForm("  "), "");
    assert.equal(normalizeForApi(null), null);
    assert.equal(normalizeForApi(""), null);
    assert.equal(normalizeForApi(" 9876543210 "), "9876543210");
  });
});
