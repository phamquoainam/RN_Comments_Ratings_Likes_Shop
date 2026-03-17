import { api } from "../../../services/api";

export const userApi = {
  // Cập nhật họ tên
  updateProfile: (name: string) =>
    api.put("/auth/user/update-profile", { name }),

  // Cập nhật Avatar (Sử dụng FormData cho file)
  updateAvatar: (formData: FormData) =>
    api.post("/auth/user/update-avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Đổi mật khẩu
  changePassword: (oldPass: string, newPass: string) =>
    api.post("/auth/user/change-password", { oldPass, newPass }),

  // --- 2 HÀM DƯỚI ĐÂY ĐÃ THÊM /auth ĐỂ KHỚP VỚI BACKEND ---

  // Yêu cầu OTP cho SĐT/Mật khẩu mới
  requestUpdateOTP: (type: string, newValue: string) =>
    api.post(`/auth/user/request-otp?type=${type}&newValue=${newValue}`),

  // Xác nhận OTP để đổi SĐT/Mật khẩu
  verifyUpdateOTP: (type: string, newValue: string, otp: string) =>
    api.post(
      `/auth/user/verify-update-otp?type=${type}&newValue=${newValue}&otp=${otp}`,
    ),
};
