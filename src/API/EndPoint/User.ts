import axiosInstance from "../Interceptor/axiosInstance";
import { logError } from "../../../firebaseSetup";

// ^ Get logged-in user profile
export const get__UserProfile = async () => {
  try {
    const response = await axiosInstance.get(`/api/v1/user/me`);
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

// ^ Edit user profile (name + optional image)
// PUT /api/v1/auth/edit-profile/:userId
export const editUserProfile = async (userId: string, formData: FormData) => {
  try {
    const response = await axiosInstance.put(
      `/api/v1/auth/edit-profile/${userId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

export const updateUserProfile = async (formData: any) => {
  try {
    const res = await axiosInstance.patch(`/api/v1/user/me`, FormDataEvent);
    return res.data;
  } catch (error: any) {
    throw error;
  }
};