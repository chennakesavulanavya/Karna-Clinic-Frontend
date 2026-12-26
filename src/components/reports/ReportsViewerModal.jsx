import { useEffect, useState } from "react";
import { AlertCircle, ExternalLink, FileText, RefreshCw, ShieldCheck, Upload, X } from "lucide-react";
import {
  REPORT_ACCEPT_ATTR,
  REPORT_MAX_COUNT,
  getAppointmentReports,
  getSessionReportToken,
  refreshReportSignedUrl,
  requestPatientReportOtp,
  setSessionReportToken,
  uploadAppointmentReports,
  verifyPatientReportOtp,
} from "@/services/reportService";

/**
 * Shared authorized viewer modal for private Supabase Storage medical reports
 * (Phase 2.7 / 2.7.2).
 *
 * Security invariants:
 * - Patients must complete independent email OTP verification (`X-Report-Token`, stored
 *   strictly in tab-scoped `sessionStorage` — never `localStorage` and never reused from
 *   Google Meet tokens) before viewing or uploading reports.
 * - Fetches fresh short-lived (300 s) signed URLs on demand with `no-referrer`.
 * - Handles `signedUrl: null` gracefully via one-click **Refresh Link**.
 * - Uploads sequentially one file per HTTP request (<= 10 MB per file, <= 5 total).
 */
export default function ReportsViewerModal({
  appointmentDbId,
  appointmentRef,
  reportToken: initialToken,
  authScope,
  allowPatientUpload = false,
  pendingFiles = [],
  onPendingFilesUpdate,
  onClose,
}) {
  const [activeToken, setActiveToken] = useState(
    () =>
      initialToken ||
      (authScope === "patient" && appointmentDbId
        ? getSessionReportToken(appointmentDbId)
        : null),
  );
  const [loading, setLoading] = useState(
    !(authScope === "patient" && !activeToken),
  );
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [reports, setReports] = useState([]);
  const [legacyNote, setLegacyNote] = useState("");
  const [refreshingId, setRefreshingId] = useState(null);
  const [retriedIds, setRetriedIds] = useState({});

  // Patient email OTP state (used only when authScope === "patient" and unverified)
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);

  // Patient upload state after OTP verification
  const [uploading, setUploading] = useState(false);

  const needsPatientOtp = authScope === "patient" && !activeToken;

  async function loadReports(tokenOverride) {
    const tokenToUse = tokenOverride ?? activeToken;
    if (authScope === "patient" && !tokenToUse) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await getAppointmentReports(
        appointmentDbId,
        tokenToUse,
        authScope,
      );
      setReports(Array.isArray(data?.reports) ? data.reports : []);
      setLegacyNote(data?.legacyNote || "");
    } catch (err) {
      const msg = err?.message || "Unable to load medical reports.";
      if (authScope === "patient" && msg.toLowerCase().includes("authentication")) {
        setSessionReportToken(appointmentDbId, null);
        setActiveToken(null);
      }
      setError(msg);
      setReports([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!appointmentDbId || needsPatientOtp) {
      return;
    }
    let cancelled = false;
    getAppointmentReports(appointmentDbId, activeToken, authScope)
      .then((data) => {
        if (cancelled) return;
        setReports(Array.isArray(data?.reports) ? data.reports : []);
        setLegacyNote(data?.legacyNote || "");
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err?.message || "Unable to load medical reports.";
        if (authScope === "patient" && msg.toLowerCase().includes("authentication")) {
          setSessionReportToken(appointmentDbId, null);
          setActiveToken(null);
        }
        setError(msg);
        setReports([]);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [appointmentDbId, activeToken, authScope, needsPatientOtp]);

  async function handleRequestOtp(e) {
    e.preventDefault();
    setOtpBusy(true);
    setError("");
    setInfoMsg("");
    try {
      const res = await requestPatientReportOtp(
        appointmentDbId,
        appointmentRef,
        otpEmail.trim(),
      );
      setOtpSent(true);
      setInfoMsg(
        res?.message ||
          "If the email matches this eligible appointment, a 6-digit verification code has been sent.",
      );
    } catch (err) {
      setError(err?.message || "Unable to send verification code.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setOtpBusy(true);
    setError("");
    setInfoMsg("");
    try {
      const { reportToken } = await verifyPatientReportOtp(
        appointmentDbId,
        appointmentRef,
        otpEmail.trim(),
        otpCode.trim(),
      );
      setActiveToken(reportToken);
      setOtpCode("");
      setInfoMsg("Identity verified. Secure report access unlocked for this tab.");
    } catch (err) {
      setError(err?.message || "Invalid verification code.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function uploadSelectedFiles(files, isPendingQueue = false) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    setInfoMsg("");
    try {
      const result = await uploadAppointmentReports(
        appointmentDbId,
        files,
        activeToken,
        authScope,
      );
      if (isPendingQueue && typeof onPendingFilesUpdate === "function") {
        // Retain ONLY failed files so retries never re-upload already persisted reports.
        onPendingFilesUpdate(result.failedFiles.map((f) => f.file));
      }
      if (result.failedFiles.length > 0) {
        const failedNames = result.failedFiles.map((f) => `${f.name}: ${f.error}`).join(" | ");
        setError(
          result.uploadedReports.length > 0
            ? `${result.uploadedReports.length} file(s) uploaded. Failed: ${failedNames}`
            : failedNames,
        );
      } else {
        setInfoMsg(`${result.uploadedReports.length} report(s) uploaded securely.`);
      }
      await loadReports(activeToken);
    } catch (err) {
      setError(err?.message || "Unable to upload medical reports.");
    } finally {
      setUploading(false);
    }
  }

  async function handleFileUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      await uploadSelectedFiles(files, false);
    } finally {
      e.target.value = "";
    }
  }

  async function handleRefresh(reportId) {
    setRefreshingId(reportId);
    setError("");
    try {
      const fresh = await refreshReportSignedUrl(
        appointmentDbId,
        reportId,
        activeToken,
        authScope,
      );
      setReports((prev) =>
        prev.map((item) => (item.reportId === reportId ? fresh : item)),
      );
    } catch (err) {
      setError(err?.message || "Unable to refresh report link.");
    } finally {
      setRefreshingId(null);
    }
  }

  function handleImageError(reportId) {
    if (retriedIds[reportId]) return;
    setRetriedIds((prev) => ({ ...prev, [reportId]: true }));
    handleRefresh(reportId);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/10 p-3 text-purple-500">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                Private Medical Reports
              </h2>
              <p className="text-xs text-slate-500">
                Secure temporary links expire after 5 minutes.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reports"
            className="rounded-xl border border-slate-300 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {error && (
            <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
              {infoMsg}
            </div>
          )}

          {needsPatientOtp ? (
            <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
                <ShieldCheck size={20} />
                <h3 className="text-base font-bold">Verify Patient Identity</h3>
              </div>
              <p className="text-xs leading-5 text-slate-600 dark:text-slate-400">
                Enter the email address registered on appointment{" "}
                <strong>{appointmentRef || ""}</strong> to receive a one-time
                6-digit verification code before uploading or viewing medical
                reports.
              </p>

              <form onSubmit={handleRequestOtp} className="space-y-3">
                <input
                  type="email"
                  required
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                  placeholder="Registered patient email"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={otpBusy || !appointmentRef}
                  className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60"
                >
                  {otpBusy ? "Sending..." : otpSent ? "Resend Verification Code" : "Send Verification Code"}
                </button>
              </form>

              {otpSent && (
                <form onSubmit={handleVerifyOtp} className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-center text-lg tracking-widest text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={otpBusy || otpCode.length !== 6}
                    className="w-full rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:opacity-60"
                  >
                    {otpBusy ? "Verifying..." : "Verify & Unlock Reports"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              {allowPatientUpload && authScope === "patient" && pendingFiles.length > 0 && (
                <div className="mb-4 rounded-xl border border-teal-200 bg-teal-50 p-4 dark:border-teal-900/50 dark:bg-teal-950/30">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-teal-900 dark:text-teal-200">
                        {pendingFiles.length} Pending Report(s) From Booking
                      </p>
                      <p className="mt-1 truncate text-xs text-teal-800 dark:text-teal-300">
                        {pendingFiles.map((f) => f?.name || "report").join(", ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => uploadSelectedFiles(pendingFiles, true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-60"
                      >
                        <Upload size={14} />
                        {uploading
                          ? "Uploading..."
                          : `Upload ${pendingFiles.length} Pending Report(s)`}
                      </button>
                      {typeof onPendingFilesUpdate === "function" && (
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => onPendingFilesUpdate([])}
                          className="rounded-lg border border-teal-300 px-3 py-2 text-xs font-medium text-teal-800 hover:bg-teal-100 disabled:opacity-60 dark:border-teal-800 dark:text-teal-300 dark:hover:bg-teal-900/50"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {allowPatientUpload && authScope === "patient" && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Upload PDF, JPG, JPEG, PNG, or WebP (max 10 MB each, {REPORT_MAX_COUNT} total).
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-500">
                    <Upload size={14} />
                    {uploading ? "Uploading..." : "Upload Report"}
                    <input
                      type="file"
                      accept={REPORT_ACCEPT_ATTR}
                      multiple
                      disabled={uploading}
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {loading && (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-purple-500" />
                  <p className="mt-3 text-sm">Loading authorized reports...</p>
                </div>
              )}

              {!loading && legacyNote && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                  {legacyNote}
                </div>
              )}

              {!loading && !error && reports.length === 0 && (
                <div className="py-10 text-center text-sm text-slate-500">
                  No medical reports are stored for this appointment yet.
                </div>
              )}

              {!loading && reports.length > 0 && (
                <div className="space-y-6">
                  {reports.map((report, index) => (
                    <div
                      key={report.reportId || index}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText size={17} className="shrink-0 text-purple-500" />
                          <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {report.displayFilename || `Medical Report ${index + 1}`}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleRefresh(report.reportId)}
                            disabled={refreshingId === report.reportId}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-50 dark:text-slate-300 dark:hover:text-white"
                          >
                            <RefreshCw
                              size={13}
                              className={
                                refreshingId === report.reportId ? "animate-spin" : ""
                              }
                            />
                            Refresh Link
                          </button>

                          {report.signedUrl && (
                            <a
                              href={report.signedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              referrerPolicy="no-referrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-500 hover:text-blue-400"
                            >
                              Open
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="p-4">
                        {!report.signedUrl ? (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                            Report uploaded safely, but its temporary link is unavailable right now. Click <strong>Refresh Link</strong> to generate a new link.
                          </div>
                        ) : report.contentType === "application/pdf" ? (
                          <iframe
                            src={report.signedUrl}
                            title={report.displayFilename || `Medical Report ${index + 1}`}
                            referrerPolicy="no-referrer"
                            className="h-[500px] w-full rounded-xl border border-slate-200 bg-white sm:h-[620px] dark:border-slate-800"
                          />
                        ) : (
                          <div className="flex max-h-[620px] justify-center overflow-auto rounded-xl bg-white p-2 dark:bg-slate-900">
                            <img
                              src={report.signedUrl}
                              alt={report.displayFilename || `Medical Report ${index + 1}`}
                              referrerPolicy="no-referrer"
                              onError={() => handleImageError(report.reportId)}
                              className="max-h-[590px] w-auto max-w-full rounded-lg object-contain"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
