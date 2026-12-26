/**
 * Razorpay payment API service (Axios client).
 *
 * Wraps backend endpoints on `PaymentController` (`/api/payment/*`) so the
 * Razorpay key secret never leaves the server. Called from `PaymentStep.jsx`.
 */
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const PAYMENT_API = `${API_BASE_URL}/api/payment`;

/**
 * Creates a server-side Razorpay order linked to an existing pending appointment.
 * Calls `POST /api/payment/create-order`.
 *
 * Security note: Sends `amount` from client state; the backend currently trusts
 * this value instead of deriving the fee from the doctor record in PostgreSQL.
 *
 * @param {number} amount Consultation fee in INR (backend multiplies by 100 for paise).
 * @param {string} appointmentId Public string appointment ID (`KC-...`) used as Razorpay receipt.
 * @param {string} customerName Patient name for request payload.
 * @param {string} customerEmail Optional patient email.
 * @param {string} customerPhone Patient phone number.
 * @returns {Promise<{ orderId: string, amount: number, currency: string, razorpayKey: string }>}
 * @throws {Error|*} Backend error response body or fallback `Error`.
 */
export async function createOrder(
  amount,
  appointmentId,
  customerName,
  customerEmail,
  customerPhone
) {
  try {
    const response = await axios.post(
      `${PAYMENT_API}/create-order`,
      {
        amount,
        appointmentId,
        customerName,
        customerEmail,
        customerPhone,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Create order failed:", error?.response?.status || "request_error");

    throw (
      error.response?.data ||
      new Error("Unable to create Razorpay order.")
    );
  }
}

/**
 * Verifies the Razorpay Checkout signature server-side (`POST /api/payment/verify`).
 *
 * Confirms the payment callback payload truly originated from Razorpay using the
 * server's secret key before `PaymentStep.jsx` marks the appointment as `BOOKED`.
 *
 * @param {{ razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string }} params
 * @returns {Promise<string>} `"PAYMENT_VERIFIED"` on success.
 * @throws {Error|*} Backend error body or fallback `Error` when verification fails.
 */
export async function verifyPaymentWithReportToken({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  appointmentId,
}) {
  try {
    const response = await axios.post(
      `${PAYMENT_API}/verify`,
      {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        appointmentId,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const headers = response.headers || {};
    const reportAccessToken =
      typeof headers.get === "function"
        ? headers.get("x-report-token") || null
        : headers["x-report-token"] || headers["X-Report-Token"] || null;

    return {
      status: response.data,
      reportAccessToken,
    };
  } catch (error) {
    console.error("Payment verification failed:", error?.response?.status || "request_error");

    throw (
      error.response?.data ||
      new Error("Payment verification failed.")
    );
  }
}

export async function verifyPayment(params) {
  const result = await verifyPaymentWithReportToken(params);
  return result.status;
}