import axios from "axios";
import { BASE_URL } from "../BASE_URL/BASE_URL";
import axiosInstance from "../Interceptor/axiosInstance";

// ^ Login Function
export const UserLogin = async (email: any, password: any) => {
  const response = await axiosInstance.post(`${BASE_URL}/api/v1/auth/login`, {
    email,
    password,
  });
  return response.data;
};

// ^ Register Function
export const UserRegister = async (userData: any) => {
  const response = await axios.post(`${BASE_URL}/api/v1/auth/signup`, userData);
  return response.data;
};

// ^ Forgot Password Function
export const forgotPassword = async (userData: any) => {
  const response = await axiosInstance.post(`${BASE_URL}/api/v1/auth/forgot-password`, userData);
  return response.data;
};

// ^ Reset Password Function
export const resetPassword = async (userData: any) => {
  const response = await axiosInstance.post(`${BASE_URL}/api/v1/auth/reset-password`, userData);
  return response.data;
};

// ^ User Verify (OTP) Function
export const VerifyOTP = async (body: any) => {
  const response = await axiosInstance.post(`${BASE_URL}/api/v1/auth/verify-otp`, body);
  return response.data;
};
