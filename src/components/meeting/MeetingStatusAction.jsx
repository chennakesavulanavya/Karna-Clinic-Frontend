import { useState } from "react";
import { AlertCircle, Clock3, ExternalLink, RefreshCw, Video, XCircle } from "lucide-react";
import {
  getAuthorizedMeetingLink,
  getMeetingStatusMeta,
  isValidGoogleMeetUrl,
} from "@/services/meetingService";

const TONE_STYLES = {
  green:
    "border-green-200 bg-green-50 text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400",
  amber:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400",
  red:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400",
  slate:
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

/**
 * Shared Google Meet status badge and authorized Join action component.
 *
 * Security rule: Never trusts a raw `meetingLink` cached in client state. When the user
 * clicks "Join Google Meet", requests the live URL from `GET /api/appointments/{id}/meeting`
 * using the caller's Bearer token (admin/doctor) or appointment-scoped capability token
 * (patient), then validates `https://meet.google.com/` before opening a new tab.
 */
export default function MeetingStatusAction({
  appointment,
  compact = false,
  allowRetry = false,
  retrying = false,
  onRetry,
  joinLabel = "Join Google Meet",
}) {
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");

  const meta = getMeetingStatusMeta(appointment);
  const badgeStyle = TONE_STYLES[meta.tone] || TONE_STYLES.slate;

  const StatusIcon =
    meta.tone === "green"
      ? Video
      : meta.tone === "amber"
        ? Clock3
        : meta.tone === "red"
          ? AlertCircle
          : XCircle;

  const canRetry =
    allowRetry &&
    typeof onRetry === "function" &&
    !meta.canJoin &&
    (meta.status === "FAILED" ||
      meta.status === "FAILED_PERMANENT" ||
      meta.status === "PENDING");

  async function handleJoin() {
    if (!appointment?.id || joining) return;
    setJoining(true);
    setJoinError("");
    try {
      const access = await getAuthorizedMeetingLink(
        appointment.id,
        appointment.meetingAccessToken
      );
      if (!isValidGoogleMeetUrl(access?.meetingLink)) {
        throw new Error("Google Meet link is not available.");
      }
      window.open(access.meetingLink.trim(), "_blank", "noopener,noreferrer");
    } catch (err) {
      setJoinError(err?.message || "Unable to access Google Meet link.");
    } finally {
      setJoining(false);
    }
  }

  if (compact) {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeStyle}`}
          >
            <StatusIcon size={13} />
            {meta.label}
          </span>

          {meta.canJoin && (
            <button
              type="button"
              onClick={handleJoin}
              disabled={joining}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Video size={13} />
              {joining ? "Verifying..." : joinLabel}
              <ExternalLink size={12} />
            </button>
          )}

          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
            >
              <RefreshCw size={12} className={retrying ? "animate-spin" : ""} />
              {retrying ? "Retrying..." : "Retry"}
            </button>
          )}
        </div>
        {joinError && (
          <p className="text-xs text-red-600 dark:text-red-400">{joinError}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${badgeStyle}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <StatusIcon size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-bold">{meta.label}</p>
            <p className="mt-0.5 text-xs opacity-90">{meta.description}</p>
            {joinError && (
              <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                {joinError}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {meta.canJoin && (
            <button
              type="button"
              onClick={handleJoin}
              disabled={joining}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Video size={16} />
              {joining ? "Verifying Access..." : joinLabel}
              <ExternalLink size={14} />
            </button>
          )}

          {canRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-current/25 bg-white/80 px-4 py-2 text-xs font-semibold transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-900/60 dark:hover:bg-slate-900"
            >
              <RefreshCw size={14} className={retrying ? "animate-spin" : ""} />
              {retrying ? "Retrying..." : "Retry Meeting Link"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
