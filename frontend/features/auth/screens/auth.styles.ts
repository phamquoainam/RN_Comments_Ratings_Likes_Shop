import { StyleSheet } from "react-native";

// Định nghĩa tone màu chung để dễ tái sử dụng
export const COLORS = {
  amber: "#F59E0B",
  amberDark: "#D97706",
  textDark: "#1E293B",
  textMuted: "#64748B",
  surface: "#FFFFFF",
  inputBg: "#FAFAFA",
  inputBorder: "#E2E8F0",
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  // Hình tròn trang trí góc trên màn hình
  circleDecor1: {
    position: "absolute",
    top: -100,
    right: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: COLORS.amber,
    opacity: 0.1,
  },
  circleDecor2: {
    position: "absolute",
    top: -50,
    right: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.amber,
    opacity: 0.15,
  },
  headerContainer: {
    marginTop: 80,
    marginBottom: 40,
  },
  brandTitle: {
    fontSize: 48,
    fontWeight: "900",
    color: COLORS.textDark,
    letterSpacing: -1,
    marginBottom: 10,
  },
  brandTitleHighlight: {
    color: COLORS.amber,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 4,
  },
  subText: {
    fontSize: 15,
    color: COLORS.textMuted,
  },
  formContainer: {
    width: "100%",
  },
  input: {
    backgroundColor: COLORS.inputBg,
    marginBottom: 16,
    fontSize: 15,
  },
  forgotPasswordWrap: {
    alignItems: "flex-end",
    marginBottom: 30,
    marginTop: -4,
  },
  forgotPasswordText: {
    color: COLORS.amberDark,
    fontWeight: "600",
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: COLORS.amber,
    height: 54,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.amber,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6, // Đổ bóng cho Android
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 50,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 15,
  },
  registerText: {
    color: COLORS.amberDark,
    fontSize: 15,
    fontWeight: "bold",
  },
});
