import { __getToken } from "../../utility/getToken";
import { BASE_URL } from "../BASE_URL/BASE_URL";
import axiosInstance from "../Interceptor/axiosInstance";
import { logError } from "../../../firebaseSetup";

export const AddTo__Cart = async (
  bookID: any,
  quantity: any,
  editionId: any
) => {
    const response = await axiosInstance.post("/api/v1/cart", {
      productId: bookID, editionId: editionId, quantity: 1,
    });
    return response.data;
};

export const get__AllCartBooks = async () => {
  const response = await axiosInstance.get(`/api/v1/cart`);
  return response.data;
};

export const delete__CartItem = async (payload: { productId: string; editionId: string }) => {
  return await axiosInstance.post(`${BASE_URL}/api/v1/cart/remove-from-cart`, payload);
};
