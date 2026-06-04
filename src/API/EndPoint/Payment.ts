import axiosInstance from "../Interceptor/axiosInstance";

// ── Create Razorpay Order ─────────────────────────────────────────
export const Create__Orders = async (
  bookID: any,
  quantity: any,
  editionId: any,
  amount: number
) => {
  const response = await axiosInstance.post("/api/payment/create-Order", {
    productId: bookID,
    editionId: editionId,
    quantity:  quantity,
    amount:    amount,
  });
  return response.data;
};

// ── Verify Payment ────────────────────────────────────────────────
// ── Verify Payment ────────────────────────────────────────────────
export const Verify__Payment = async (
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
) => {
  const response = await axiosInstance.patch("/api/payment/verify-payment", {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  });
  return response.data;
};