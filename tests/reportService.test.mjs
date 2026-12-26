import assert from "node:assert/strict";
import { describe, it, beforeEach, afterEach } from "node:test";

// Lightweight mock for import.meta.env / localStorage used by reportService.js
globalThis.localStorage = {
  _store: new Map(),
  getItem(k) { return this._store.has(k) ? this._store.get(k) : null; },
  setItem(k, v) { this._store.set(k, String(v)); },
  removeItem(k) { this._store.delete(k); },
  clear() { this._store.clear(); },
};

// Direct behavioral test of sequential upload, X-Report-Token isolation & partial retry
describe("reportService — Phase 2.7.1 sequential upload & X-Report-Token contract", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  async function loadFreshReportService() {
    // Load raw ESM source transformed for Node (replacing @/ aliases & Vite env).
    const fs = await import("node:fs");
    const path = await import("node:path");
    const srcPath = path.resolve("src/services/reportService.js");
    let code = fs.readFileSync(srcPath, "utf8");
    const authUrl = new URL("../src/utils/authHeaders.js", import.meta.url).href;
    const safeLogUrl = new URL("../src/utils/safeLog.js", import.meta.url).href;
    code = code
      .replace('"@/utils/authHeaders"', JSON.stringify(authUrl))
      .replace('"@/utils/safeLog"', JSON.stringify(safeLogUrl))
      .replace("import.meta.env.VITE_API_BASE_URL", '"https://api.example.test"');
    const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
    return await import(dataUrl);
  }

  it("uploads sequentially one file per request with X-Report-Token and preserves partial success", async () => {
    const svc = await loadFreshReportService();
    const calls = [];
    globalThis.fetch = async (url, init) => {
      const files = init.body.getAll("files");
      calls.push({ url, headers: init.headers, fileCount: files.length, fileName: files[0].name });
      if (files[0].name === "fail.pdf") {
        return new Response("Storage error", { status: 503 });
      }
      return new Response(
        JSON.stringify({
          reports: [{ reportId: `RPT-${files[0].name}`, displayFilename: files[0].name }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    const f1 = new File([new Uint8Array([1, 2, 3])], "one.pdf", { type: "application/pdf" });
    const f2 = new File([new Uint8Array([1, 2, 3])], "fail.pdf", { type: "application/pdf" });
    const f3 = new File([new Uint8Array([1, 2, 3])], "two.png", { type: "image/png" });

    const result = await svc.uploadAppointmentReports(42, [f1, f2, f3], "rpt-tok-123", "patient");

    assert.equal(calls.length, 3);
    for (const c of calls) {
      assert.equal(c.fileCount, 1); // Strictly ONE file per HTTP request!
      assert.equal(c.headers["X-Report-Token"], "rpt-tok-123");
      assert.equal(c.headers["X-Meeting-Token"], undefined); // NEVER sends meeting token!
      assert.ok(!c.url.includes("token=")); // NEVER puts token in URL query string!
    }
    assert.equal(result.partialSuccess, true);
    assert.equal(result.uploadedReports.length, 2);
    assert.equal(result.failedFiles.length, 1);
    assert.equal(result.failedFiles[0].name, "fail.pdf");

    // Retrying ONLY failedFiles sends strictly 1 request (no duplicate re-uploads!)
    calls.length = 0;
    globalThis.fetch = async (url, init) => {
      const files = init.body.getAll("files");
      calls.push({ url, headers: init.headers, fileCount: files.length, fileName: files[0].name });
      return new Response(
        JSON.stringify({ reports: [{ reportId: "RPT-retry", displayFilename: files[0].name }] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };
    await svc.uploadSingleAppointmentReport(42, result.failedFiles[0].file, "rpt-tok-123", "patient");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].fileName, "fail.pdf");
  });

  it("enforces client-side extension, 10 MB, and 5-file validation & maps 413 cleanly", async () => {
    const svc = await loadFreshReportService();
    assert.ok(svc.validateReportFiles([new File(["x"], "bad.exe")]).includes("PDF"));
    assert.ok(svc.validateReportFiles([new File([new Uint8Array(10 * 1024 * 1024 + 1)], "big.pdf")]).includes("10 MB"));
    const six = Array.from({ length: 6 }, (_, i) => new File(["x"], `r${i}.pdf`));
    assert.ok(svc.validateReportFiles(six).includes("5"));

    globalThis.fetch = async () => new Response("Too large", { status: 413 });
    const res = await svc.uploadAppointmentReports(
      42,
      [new File(["x"], "a.pdf", { type: "application/pdf" })],
      "rpt-tok-123",
      "patient",
    );
    assert.equal(res.failedFiles.length, 1);
    assert.ok(res.failedFiles[0].error.includes("10 MB"));
  });

  it("never falls back to meeting token or sends Bearer null for patient scope", async () => {
    const svc = await loadFreshReportService();
    let seenHeaders = null;
    globalThis.fetch = async (_url, init) => {
      seenHeaders = init.headers;
      return new Response("Authentication required", { status: 401 });
    };
    await assert.rejects(() => svc.getAppointmentReports(42, null, "patient"));
    assert.equal(seenHeaders["X-Report-Token"], undefined);
    assert.equal(seenHeaders["X-Meeting-Token"], undefined);
    assert.equal(seenHeaders["Authorization"], undefined);
  });
});
