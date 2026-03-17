import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { TextInput } from "react-native-paper"; // Dùng UI của Paper cho xịn
import { handleApiError } from "../../../services/api";
import { register, verifyOtp } from "../services/auth.api";

// Import file styles dùng chung
import { COLORS, styles } from "./auth.styles";

export default function RegisterScreen() {
  const [step, setStep] = useState<number>(1);

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async () => {
    if (!email || !username || !password || !confirmPassword) {
      Alert.alert("Thông báo", "Vui lòng nhập đầy đủ thông tin");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
      return;
    }

    setLoading(true);
    try {
      const response = await register(email, username, password);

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

  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 6) {
      Alert.alert("Thông báo", "Vui lòng nhập đủ 6 số OTP");
      return;
    }

    setLoading(true);
    try {
      const response = await verifyOtp(email, otp);

      if (response.data.success) {
        Alert.alert("Thành công", "Tài khoản đã được kích hoạt!", [
          { text: "Đăng nhập ngay", onPress: () => router.replace("/login") },
        ]);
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* --- DECOR BACKGROUND GÓC TRÊN --- */}
        <View style={styles.circleDecor1} />
        <View style={styles.circleDecor2} />

        {/* --- HEADER SECTION --- */}
        <View style={[styles.headerContainer, { marginTop: 60 }]}>
          <Text style={styles.brandTitle}>
            Tech<Text style={styles.brandTitleHighlight}>&</Text>Fas
          </Text>
          <Text style={styles.welcomeText}>
            {step === 1 ? "Tạo tài khoản mới" : "Xác thực Email"}
          </Text>
          <Text style={styles.subText}>
            {step === 1
              ? "Điền thông tin để bắt đầu mua sắm"
              : `Nhập mã 6 số được gửi về ${email}`}
          </Text>
        </View>

        {/* --- FORM SECTION --- */}
        <View style={styles.formContainer}>
          {step === 1 ? (
            <>
              <TextInput
                mode="outlined"
                label="Địa chỉ Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                outlineColor={COLORS.inputBorder}
                activeOutlineColor={COLORS.amber}
                style={styles.input}
                left={<TextInput.Icon icon="email-outline" color="#94A3B8" />}
              />

              <TextInput
                mode="outlined"
                label="Tên tài khoản (Username)"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                outlineColor={COLORS.inputBorder}
                activeOutlineColor={COLORS.amber}
                style={styles.input}
                left={<TextInput.Icon icon="account-outline" color="#94A3B8" />}
              />

              <TextInput
                mode="outlined"
                label="Mật khẩu"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                outlineColor={COLORS.inputBorder}
                activeOutlineColor={COLORS.amber}
                style={styles.input}
                left={<TextInput.Icon icon="lock-outline" color="#94A3B8" />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye-off-outline" : "eye-outline"}
                    color="#94A3B8"
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
              />

              <TextInput
                mode="outlined"
                label="Xác nhận mật khẩu"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                outlineColor={COLORS.inputBorder}
                activeOutlineColor={COLORS.amber}
                style={styles.input}
                left={
                  <TextInput.Icon icon="lock-check-outline" color="#94A3B8" />
                }
                right={
                  <TextInput.Icon
                    icon={
                      showConfirmPassword ? "eye-off-outline" : "eye-outline"
                    }
                    color="#94A3B8"
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                }
              />

              {/* NÚT ĐĂNG KÝ */}
              <TouchableOpacity
                style={[
                  styles.loginButton,
                  { marginTop: 10 },
                  loading && { opacity: 0.7 },
                ]}
                onPress={handleRegister}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.loginButtonText}>ĐĂNG KÝ TÀI KHOẢN</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              {/* BƯỚC 2: NHẬP OTP */}
              <TextInput
                mode="outlined"
                label="Mã xác thực (OTP)"
                value={otp}
                onChangeText={setOtp}
                keyboardType="numeric"
                maxLength={6}
                outlineColor={COLORS.inputBorder}
                activeOutlineColor={COLORS.amber}
                style={[
                  styles.input,
                  { textAlign: "center", fontSize: 24, letterSpacing: 10 },
                ]} // Căn giữa và làm to số OTP
              />

              <TouchableOpacity
                style={[
                  styles.loginButton,
                  { marginTop: 20 },
                  loading && { opacity: 0.7 },
                ]}
                onPress={handleVerifyOtp}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.loginButtonText}>XÁC NHẬN MÃ OTP</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* --- FOOTER SECTION --- */}
        <View style={[styles.footerContainer, { marginTop: 40 }]}>
          <Text style={styles.footerText}>Bạn đã có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.registerText}>Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
