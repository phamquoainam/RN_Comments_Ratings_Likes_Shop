import { Redirect } from "expo-router";
import { useAuthStore } from "../store/useAuthStore"; // Chỉnh đường dẫn cho đúng

export default function StartPage() {
  // Lấy trạng thái đăng nhập từ Zustand
  const { user } = useAuthStore();

  // Nếu đã đăng nhập -> Vào HomeScreen (nằm trong thư mục main)
  // Nếu chưa đăng nhập -> Vào trang Login (nằm trong thư mục auth)
  if (user) {
    return <Redirect href="/(main)" />;
  } else {
    return <Redirect href="/(auth)/login" />;
  }
}
