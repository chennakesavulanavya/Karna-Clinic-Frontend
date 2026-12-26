import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  ExternalLink,
  Link2Off,
  RefreshCw,
  Video,
} from "lucide-react";

import {
  disconnectGoogleCalendar,
  formatConnectedAtTimestamp,
  getGoogleCalendarAuthorizeUrl,
  getGoogleCalendarStatus,
  parseGoogleCalendarCallbackParams,
} from "@/services/googleCalendarService";

/**
 * Admin Settings card managing the clinic's single Google OAuth 2.0 Calendar connection
 * used for automated Google Meet consultation provisioning (Phase 3.5.42).
 *
 * Never stores, receives, or renders OAuth tokens, client secrets, or encrypted payloads.
 */
export default function GoogleCalendarCard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [banner, setBanner] = useState(() => parseGoogleCalendarCallbackParams(location.search));
  const [loadError, setLoadError] = useState("");

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getGoogleCalendarStatus();
      setStatusData(data);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        navigate("/admin/login");
        return;
      }
      setLoadError(err?.message || "Unable to load Google Calendar status.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (parseGoogleCalendarCallbackParams(location.search)) {
      navigate("/admin/settings", { replace: true });
    }
  }, [location.search, navigate]);

  useEffect(() => {
    let cancelled = false;
    getGoogleCalendarStatus()
      .then((data) => {
        if (!cancelled) {
          setStatusData(data);
          setLoadError("");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 401 || err?.status === 403) {
          navigate("/admin/login");
          return;
        }
        setLoadError(err?.message || "Unable to load Google Calendar status.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function handleConnect() {
    if (connecting) return;
    setConnecting(true);
    setBanner(null);
    setLoadError("");
    try {
      const authorizationUrl = await getGoogleCalendarAuthorizeUrl();
      window.location.assign(authorizationUrl);
    } catch (err) {
      if (err?.status === 401) {
        navigate("/admin/login");
        return;
      }
      setBanner({
        type: "error",
        message: err?.message || "Could not start Google Calendar connection.",
      });
      setConnecting(false);
    }
  }

  async function handleDisconnect() {
    if (disconnecting) return;
    const confirmed = window.confirm(
      "Disconnect the clinic Google Calendar account? New consultations will not generate Google Meet links until reconnected.",
    );
    if (!confirmed) return;

    setDisconnecting(true);
    setBanner(null);
    setLoadError("");
    try {
      const result = await disconnectGoogleCalendar();
      setBanner({
        type: result?.remoteRevoked === false ? "warning" : "success",
        message:
          result?.message || "Google Calendar disconnected and local credentials cleared.",
      });
      await fetchStatus();
    } catch (err) {
      if (err?.status === 401) {
        navigate("/admin/login");
        return;
      }
      setBanner({
        type: "error",
        message: err?.message || "Failed to disconnect Google Calendar.",
      });
    } finally {
      setDisconnecting(false);
    }
  }

  const isConnected = Boolean(statusData?.connected);
  const canManage = statusData?.canManageConnection === true;

  const bannerClasses =
    banner?.type === "success"
      ? "border-green-200 bg-green-50 text-green-800 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300"
      : banner?.type === "warning"
        ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300"
        : "border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300";

  return (
    <div
      className="
        mt-6
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-white
        shadow-sm
        transition-colors
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Header */}
      <div
        className="
          flex
          flex-col
          gap-3
          border-b
          border-slate-200
          bg-slate-50/80
          p-5
          sm:flex-row
          sm:items-center
          sm:justify-between
          sm:p-6
          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Video size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold sm:text-2xl">
              Google Calendar &amp; Meet
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Connect the clinic-owned Google account to generate Google Meet consultation links automatically.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {loading ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <RefreshCw size={13} className="animate-spin" />
              Checking...
            </span>
          ) : loadError ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
              <AlertCircle size={13} />
              Status Error
            </span>
          ) : isConnected ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-400">
              <CheckCircle2 size={13} />
              Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400">
              <AlertCircle size={13} />
              Not Connected
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="space-y-5 p-5 sm:p-6 lg:p-8">
        {banner && (
          <div
            role={banner.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${bannerClasses}`}
          >
            {banner.type === "success" ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
            )}
            <p className="font-medium">{banner.message}</p>
          </div>
        )}

        {loadError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{loadError}</p>
          </div>
        )}

        {!loading && !loadError && !isConnected && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
            <CalendarCheck2 size={20} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                Google Calendar has not been connected yet
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-800/90 dark:text-amber-300/80">
                New consultations cannot automatically create Google Meet rooms until an administrator
                authorizes the clinic-owned Google account below.
                {statusData?.lastError ? ` Last status code: ${statusData.lastError}.` : ""}
              </p>
            </div>
          </div>
        )}

        {!loading && !loadError && isConnected && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Connected At
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                {formatConnectedAtTimestamp(statusData.connectedAt)}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Granted Scope
              </p>
              <p className="mt-1 break-all text-xs font-medium text-slate-700 dark:text-slate-300">
                {statusData.scopes || "calendar.events"}
              </p>
            </div>

            {statusData.lastError && (
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Last Error Code
                </p>
                <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                  {statusData.lastError}
                </p>
              </div>
            )}
          </div>
        )}

        {!loading && !loadError && statusData && !canManage && (
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-slate-500" />
            <p>
              Only the clinic&apos;s designated admin doctor account may connect or disconnect Google Calendar.
              Sign in with the designated admin doctor account to manage this connection.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={fetchStatus}
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh Status
          </button>

          {isConnected && canManage && (
            <button
              type="button"
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50"
            >
              <Link2Off size={15} />
              {disconnecting ? "Disconnecting..." : "Disconnect"}
            </button>
          )}

          {canManage && (
            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Video size={16} />
              {connecting
                ? "Redirecting to Google..."
                : isConnected
                  ? "Reconnect Google Calendar"
                  : "Connect Google Calendar"}
              <ExternalLink size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
