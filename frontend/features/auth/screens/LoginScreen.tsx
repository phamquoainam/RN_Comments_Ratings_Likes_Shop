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
import { TextInput } from "react-native-paper";

import { handleApiError } from "../../../services/api";
import { useAuthStore } from "../../../store/useAuthStore";
import { login } from "../services/auth.api";

// Import file styles vừa tách (Nhớ điều chỉnh đường dẫn import cho đúng với thư mục của bạn)
import { COLORS, styles } from "./auth.styles";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const setAuth = useAuthStore((state) => state.login);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Thông báo", "Vui lòng nhập đầy đủ tài khoản và mật khẩu");
      return;
    }

    setLoading(true);
    try {
      const res = await login(username, password);
      const serverResponse = res.data;

      if (serverResponse && serverResponse.success) {
        const token = serverResponse.data.token;
        const userFromServer = serverResponse.data.user;

        if (token && userFromServer) {
          setAuth(userFromServer, token);
          console.log("--- ĐĂNG NHẬP THÀNH CÔNG ---");
          router.replace("/(main)");
        } else {
          Alert.alert("Lỗi", "Không tìm thấy dữ liệu người dùng từ Server");
        }
      } else {
        Alert.alert("Lỗi", serverResponse.message || "Đăng nhập thất bại");
      }
    } catch (err) {
      Alert.alert("Lỗi", handleApiError(err));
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
        <View style={styles.headerContainer}>
          <Text style={styles.brandTitle}>
            Tech<Text style={styles.brandTitleHighlight}>&</Text>Fas
          </Text>
          <Text style={styles.welcomeText}>Chào mừng bạn quay trở lại!</Text>
          <Text style={styles.subText}>
            Đăng nhập để khám phá các tuyệt tác
          </Text>
        </View>

        {/* --- FORM SECTION --- */}
        <View style={styles.formContainer}>
          <TextInput
            mode="outlined"
            label="Tài khoản / Email"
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

          {/* QUÊN MẬT KHẨU */}
          <TouchableOpacity
            style={styles.forgotPasswordWrap}
            onPress={() => router.push("/forgot-password")}
          >
            <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
          </TouchableOpacity>

          {/* NÚT ĐĂNG NHẬP */}
          <TouchableOpacity
            style={[styles.loginButton, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* --- FOOTER SECTION --- */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Bạn chưa có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.push("/register")}>
            <Text style={styles.registerText}>Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
