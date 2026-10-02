import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const PAYMENT_API = `${API_BASE_URL}/api/payment`;

/**
 * Create Razorpay Order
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
    console.error("Create Order Error:", error);

    throw (
      error.response?.data ||
      new Error("Unable to create Razorpay order.")
    );
  }
}

/**
 * Verify Razorpay Payment Signature
 */
export async function verifyPayment({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  try {
    const response = await axios.post(
      `${PAYMENT_API}/verify`,
      {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Payment Verification Error:", error);

    throw (
      error.response?.data ||
      new Error("Payment verification failed.")
    );
  }
}