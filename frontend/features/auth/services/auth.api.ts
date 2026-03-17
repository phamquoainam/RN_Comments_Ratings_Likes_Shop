import { api } from "../../../services/api";

export const login = (username: string, password: string) =>
  api.post("/auth/login", { username, password });

export const register = (email: string, username: string, password: string) =>
  api.post("/auth/register", { email, username, password });

export const verifyOtp = (email: string, otp: string) =>
  api.post("/auth/verify-otp", { email, otp });

export const forgotPassword = (email: string) =>
  api.post("/auth/forgot-password", { email });

export const resetPassword = (
  email: string,
  otp: string,
  newPassword: string,
) => api.post("/auth/reset-password", { email, otp, newPassword });
