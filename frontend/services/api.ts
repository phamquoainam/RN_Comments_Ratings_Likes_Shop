import axios from "axios";
import { useAuthStore } from "../store/useAuthStore";

export const api = axios.create({
  baseURL: "http://10.0.2.2:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// TRẠM KIỂM SOÁT: TỰ ĐỘNG ĐÍNH KÈM TOKEN
api.interceptors.request.use(
  (config) => {
    // Lấy token trực tiếp từ Zustand Store
    const token = useAuthStore.getState().token;

    // Nếu có token thì gắn vào header Authorization
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export const handleApiError = (error: any): string => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  return "Không thể kết nối đến server";
};
