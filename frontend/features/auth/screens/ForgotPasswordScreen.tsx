import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { handleApiError } from "../../../services/api";
import { forgotPassword, resetPassword } from "../services/auth.api";
import { authStyles as styles } from "../styles/auth.styles";

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState<number>(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    setLoading(true);
    try {
      const response = await forgotPassword(email);

      if (response.data.success) {
        Alert.alert("Thông báo", response.data.message);
        setStep(2);
      } else {
        Alert.alert("Thất bại", response.data.message);
      }
    } catch (error) {
      Alert.alert("Lỗi", handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (newPassword !== confirmNewPassword) {
      Alert.alert("Lỗi", "Mật khẩu mới không khớp");
      return;
    }

    setLoading(true);
    try {
      const response = await resetPassword(email, otp, newPassword);

      if (response.data.success) {
        Alert.alert(
          "Thành công",
          "Đổi mật khẩu thành công. Vui lòng đăng nhập lại.",
          [{ text: "OK", onPress: () => router.replace("/login") }],
        );
      } else {
        Alert.alert("Thất bại", response.data.message);
      }
    } catch (error) {
      Alert.alert("Lỗi", handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {step === 1 ? "Quên Mật Khẩu" : "Đặt Lại Mật Khẩu"}
      </Text>

      {step === 1 ? (
        <>
          <Text style={{ marginBottom: 10, textAlign: "center" }}>
            Nhập email để nhận mã OTP
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email của bạn"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TouchableOpacity style={styles.button} onPress={handleSendOtp}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>GỬI MÃ OTP</Text>
            )}
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Mã OTP (6 số)"
            value={otp}
            onChangeText={setOtp}
            keyboardType="numeric"
            maxLength={6}
          />

          <TextInput
            style={styles.input}
            placeholder="Mật khẩu mới"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />

          <TextInput
            style={styles.input}
            placeholder="Xác nhận mật khẩu mới"
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleResetPassword}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>ĐỔI MẬT KHẨU</Text>
            )}
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity style={{ marginTop: 20 }} onPress={() => router.back()}>
        <Text style={styles.link}>Quay lại</Text>
      </TouchableOpacity>
    </View>
  );
}
