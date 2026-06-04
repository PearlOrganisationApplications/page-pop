import axiosInstance from "../Interceptor/axiosInstance";
import { logError } from "../../../firebaseSetup";

export const get__TopPublisher = async () => {
 try {
        const response = await axiosInstance.get(`/api/v1/publisher`);
    return response.data;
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