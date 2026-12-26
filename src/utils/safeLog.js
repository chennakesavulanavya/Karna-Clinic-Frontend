/**
 * Safe operational logging and API error formatting helpers.
 *
 * Security rule (P26R-HIGH-03, P26R-MED-01):
 * - Never log raw Axios `error` objects (they attach `error.config.data` and
 *   `error.config.headers.Authorization`, which can leak passwords, patient PHI,
 *   payment details, or Bearer tokens into browser DevTools console).
 * - Format structured backend validation payloads (`{ error, message, fields }`)
 *   into readable text instead of displaying `[object Object]`.
 */

/**
 * Returns a sanitized diagnostic summary containing no request bodies, headers,
 * credentials, tokens, or patient information.
 *
 * @param {unknown} error
 * @returns {string}
 */
export function safeErrorSummary(error) {
  const status = error?.response?.status;
  if (typeof status === "number") {
    return `HTTP ${status}`;
  }
  if (typeof error?.code === "string" && error.code.trim()) {
    return error.code.trim();
  }
  if (
    typeof error?.name === "string" &&
    error.name.trim() &&
    error.name !== "AxiosError"
  ) {
    return error.name.trim();
  }
  return "request_error";
}

/**
 * Converts a backend error payload (plain string or JSON `{ message, fields }`)
 * into a concise user-facing message so alerts never display `[object Object]`.
 *
 * @param {unknown} payload
 * @param {string} [fallback="Request failed. Please try again."]
 * @returns {string}
 */
export function formatApiErrorMessage(
  payload,
  fallback = "Request failed. Please try again."
) {
  if (typeof payload === "string" && payload.trim()) {
    return payload.trim();
  }
  if (payload && typeof payload === "object") {
    if (payload.fields && typeof payload.fields === "object") {
      const messages = Object.values(payload.fields).filter(
        (v) => typeof v === "string" && v.trim()
      );
      if (messages.length > 0) {
        return messages.join("\n");
      }
    }
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message.trim();
    }
    if (typeof payload.error === "string" && payload.error.trim()) {
      return payload.error.trim();
    }
  }
  return fallback;
}
