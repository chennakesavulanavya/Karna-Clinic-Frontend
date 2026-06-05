import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;

export const createOrder = async (amount) => {
  const response = await axios.post(
    `${API}/api/payment/create-order`,
    {
      amount,
    }
  );

  return response.data;
};

export const verifyPayment = async (
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature
) => {
  const response = await axios.post(
    `${API}/api/payment/verify`,
    {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    }
  );

  return response.data;
};