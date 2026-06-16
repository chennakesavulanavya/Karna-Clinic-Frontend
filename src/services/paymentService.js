import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;

export const createOrder = async (
  amount,
  customerName,
  customerEmail,
  customerPhone
) => {
  const response = await axios.post(
    `${API}/api/payment/cashfree/create-order`,
    {
      amount,
      customerName,
      customerEmail,
      customerPhone,
    }
  );

  return response.data;
};

export const getPaymentStatus = async (orderId) => {
  const response = await axios.get(
    `${API}/api/payment/cashfree/status/${orderId}`
  );

  return response.data;
};