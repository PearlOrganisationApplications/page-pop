import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../BASE_URL/BASE_URL";
import { navigate } from "../../utility/navigationRef";
import { __getToken } from "../../utility/getToken";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ^ Request Interceptor
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      const token = await __getToken(); 
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error reading token from AsyncStorage:", error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ^ Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.warn(" Token expired or unauthorized");

      await AsyncStorage.removeItem("user__token");
      navigate("AuthScreen"); 
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
