import axios from "axios";
import { BASE_URL } from "../BASE_URL/BASE_URL";
import axiosInstance from "../Interceptor/axiosInstance";
import { logError } from "../../../firebaseSetup";

export const get__AllCategories = async () => {
  try {
    const response = await axiosInstance.get(`/api/v1/category`);
    return response.data;
  } catch (error: any) {
      const errDetails = {
      message: error?.response?.data.message || error || "Unknown error",
      code: error?.response?.data?.status || "NO_STATUS",
      url: error?.config?.url,
      method: error?.config?.method,
      data: error?.response?.data || null,
    };

    logError(errDetails, "Fatal");
  }
};
