import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Avatar,
  Button,
  IconButton,
  Modal,
  Portal,
  Text,
  TextInput,
} from "react-native-paper";
import { useAuthStore } from "../../../store/useAuthStore";
import { userApi } from "../../profile/services/user.api";
import { COLORS, styles } from "./Profile.styles";

const ProfileScreen = () => {
  const { user, updateUser, logout } = useAuthStore();

  // 1. TÊN ĐĂNG NHẬP: Lấy chuẩn xác từ username trong store (KHÔNG DÙNG name nữa)
  const actualUsername = user?.username;

  // 2. TÊN HIỂN THỊ (DISPLAY NAME):
  // Nếu có displayName thì dùng, nếu không có thì gán mặc định bằng actualUsername
  const currentDisplayName =
    user?.displayName || actualUsername || "Người dùng";

  const [displayNameInput, setDisplayNameInput] = useState(currentDisplayName);
  const [loading, setLoading] = useState(false);

  const [visibleModal, setVisibleModal] = useState<"password" | "phone" | null>(
    null,
  );
  const [otp, setOtp] = useState("");
  const [newValue, setNewValue] = useState("");

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Thông báo",
        "Cần quyền truy cập thư viện ảnh để đổi Avatar!",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const selectedImage = result.assets[0];
      const formData = new FormData();
      // @ts-ignore
      formData.append("avatar", {
        uri: selectedImage.uri,
        name: "avatar.jpg",
        type: "image/jpeg",
      });

      try {
        setLoading(true);
        const response = await userApi.updateAvatar(formData);
        updateUser({ avatar: response.data.avatarUrl });
        Alert.alert("Thành công", "Đã cập nhật ảnh đại diện!");
      } catch (err) {
        Alert.alert("Lỗi", "Không thể tải ảnh lên server.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleUpdateName = async () => {
    if (!displayNameInput.trim()) {
      Alert.alert("Thông báo", "Tên hiển thị không được để trống!");
      return;
    }

    try {
      setLoading(true);
      // Gửi tên hiển thị mới lên server
      await userApi.updateProfile(displayNameInput);

      // CHỈ CẬP NHẬT DISPLAY NAME TRONG STORE, GIỮ NGUYÊN USERNAME
      updateUser({ displayName: displayNameInput });

      Alert.alert("Thành công", "Đã cập nhật tên hiển thị!");
    } catch (err) {
      Alert.alert("Lỗi", "Cập nhật tên thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Xác nhận", "Bạn có chắc chắn muốn đăng xuất không?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đăng xuất",
        style: "destructive",
        onPress: () => {
          logout();
          router.replace("/login" as any);
        },
      },
    ]);
  };

  const handleRequestOTP = async () => {
    if (!newValue) {
      Alert.alert("Thông báo", "Vui lòng nhập thông tin mới!");
      return;
    }
    try {
      await userApi.requestUpdateOTP(visibleModal as any, newValue);
      if (visibleModal === "phone") {
        Alert.alert(
          "Thông báo",
          "Hệ thống đã gửi OTP. (Môi trường Dev: check log Backend)",
        );
      } else if (visibleModal === "password") {
        Alert.alert(
          "Thông báo",
          "Mã xác thực OTP đã được gửi về Email đăng ký của bạn!",
        );
      }
    } catch (err) {
      Alert.alert("Lỗi", "Không thể yêu cầu OTP lúc này.");
    }
  };

  const handleVerifyOTP = async () => {
    const type = visibleModal;
    try {
      setLoading(true);
      await userApi.verifyUpdateOTP(type as any, newValue, otp);
      if (type === "phone") {
        updateUser({ phone: newValue });
      }
      setVisibleModal(null);
      setOtp("");
      setNewValue("");
      Alert.alert(
        "Thành công",
        `Đã cập nhật ${type === "phone" ? "Số điện thoại" : "Mật khẩu"} thành công!`,
      );
    } catch (err) {
      Alert.alert("Lỗi", "Mã OTP không chính xác hoặc đã hết hạn");
    } finally {
      setLoading(false);
    }
  };

  const renderMenuItem = (
    icon: string,
    label: string,
    value: string | undefined | null,
    onPress?: () => void,
    isWarning?: boolean,
    isPassword?: boolean,
  ) => (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <Avatar.Icon
        size={36}
        icon={icon}
        color={COLORS.amberDark}
        style={{ backgroundColor: COLORS.lightGoldenrod }}
      />
      <View style={{ flex: 1, marginLeft: 15 }}>
        <Text style={{ fontSize: 12, color: COLORS.textMuted }}>{label}</Text>
        <Text
          style={{
            fontSize: 15,
            fontWeight: "600",
            color: !value && isWarning ? "#EF4444" : COLORS.textDark,
          }}
        >
          {value
            ? value
            : isPassword
              ? "********"
              : isWarning
                ? "Bắt buộc cập nhật SĐT"
                : "Chưa cập nhật"}
        </Text>
      </View>
      {onPress ? (
        <IconButton
          icon="chevron-right"
          iconColor={COLORS.textMuted}
          size={20}
        />
      ) : (
        <IconButton icon="check-decagram" iconColor="#10B981" size={20} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={{ position: "absolute", top: 45, left: 10, zIndex: 999 }}>
        <IconButton
          icon="arrow-left"
          size={26}
          iconColor={COLORS.textDark || "#1E293B"}
          style={{ backgroundColor: "rgba(255, 255, 255, 0.7)" }}
          onPress={() => router.back()}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.headerBackground} />

        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            {user?.avatar ? (
              <Avatar.Image
                size={120}
                source={{ uri: user.avatar }}
                style={{ backgroundColor: "#FFFFFF" }}
              />
            ) : (
              <Avatar.Icon
                size={120}
                icon="account"
                color="#94A3B8"
                style={{ backgroundColor: "#F1F5F9" }}
              />
            )}
            <TouchableOpacity
              style={styles.editAvatarBtn}
              onPress={pickImage}
              disabled={loading}
            >
              <IconButton icon="camera" iconColor="white" size={18} />
            </TouchableOpacity>
          </View>

          {/* HIỂN THỊ TÊN CHÍNH (Display Name đã được tính toán) */}
          <Text style={styles.userName}>{currentDisplayName}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>THÔNG TIN CÁ NHÂN</Text>
          <TextInput
            label="Tên hiển thị"
            value={displayNameInput}
            onChangeText={setDisplayNameInput}
            mode="flat"
            style={styles.input}
            underlineColor={COLORS.lightGoldenrod}
            activeUnderlineColor={COLORS.amber}
          />
          <Button
            mode="contained"
            onPress={handleUpdateName}
            loading={loading}
            style={styles.saveButton}
            contentStyle={{ height: 48 }}
          >
            Lưu thay đổi
          </Button>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>BẢO MẬT & LIÊN HỆ</Text>

          {/* TRUYỀN actualUsername VÀO ĐÂY */}
          {renderMenuItem(
            "account-key-outline",
            "Tên đăng nhập (Username)",
            actualUsername,
            undefined,
            false,
            false,
          )}

          {renderMenuItem(
            "email",
            "Địa chỉ Email",
            user?.email,
            undefined,
            false,
            false,
          )}
          {renderMenuItem(
            "phone-outline",
            "Số điện thoại",
            user?.phone,
            () => setVisibleModal("phone"),
            true,
            false,
          )}
          {renderMenuItem(
            "lock-outline",
            "Mật khẩu",
            null,
            () => setVisibleModal("password"),
            false,
            true,
          )}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>QUẢN LÝ ĐƠN HÀNG</Text>
          <Button
            icon="truck-delivery-outline"
            mode="contained"
            onPress={() => router.push("/orders" as any)}
            style={styles.saveButton}
            contentStyle={{ height: 48 }}
          >
            Theo dõi đơn hàng của tôi
          </Button>
        </View>

        <View style={{ paddingHorizontal: 0, marginTop: 10, marginBottom: 40 }}>
          <Button
            icon="logout"
            mode="outlined"
            onPress={handleLogout}
            textColor="#EF4444"
            style={{
              borderColor: "#EF4444",
              borderRadius: 15,
              borderWidth: 1.5,
            }}
            contentStyle={{ height: 50 }}
          >
            Đăng xuất tài khoản
          </Button>
        </View>
      </ScrollView>

      <Portal>
        {/* ... (Phần Modal OTP Giữ Nguyên) ... */}
        <Modal
          visible={!!visibleModal}
          onDismiss={() => {
            setVisibleModal(null);
            setNewValue("");
            setOtp("");
          }}
          contentContainerStyle={styles.modalContainer}
        >
          <Text style={styles.modalTitle}>
            {visibleModal === "password"
              ? "Đổi mật khẩu"
              : "Cập nhật Số điện thoại"}
          </Text>

          <TextInput
            label={
              visibleModal === "password" ? "Mật khẩu mới" : "Số điện thoại mới"
            }
            value={newValue}
            onChangeText={setNewValue}
            mode="outlined"
            secureTextEntry={visibleModal === "password"}
            outlineColor="#F1F5F9"
            activeOutlineColor={COLORS.amber}
            style={{ marginBottom: 12 }}
          />

          <Button
            mode="outlined"
            onPress={handleRequestOTP}
            style={styles.otpBtn}
            textColor={COLORS.amberDark}
          >
            Nhận mã xác thực qua{" "}
            {visibleModal === "password" ? "Email" : "Console"}
          </Button>

          <View
            style={{
              height: 1,
              backgroundColor: "#F1F5F9",
              marginVertical: 20,
            }}
          />

          <TextInput
            label="Mã xác thực (OTP)"
            value={otp}
            onChangeText={setOtp}
            mode="outlined"
            keyboardType="number-pad"
            maxLength={6}
            outlineColor="#F1F5F9"
            activeOutlineColor={COLORS.amber}
            style={{
              marginBottom: 20,
              textAlign: "center",
              letterSpacing: 10,
              fontSize: 20,
            }}
          />

          <Button
            mode="contained"
            onPress={handleVerifyOTP}
            loading={loading}
            style={styles.saveButton}
            contentStyle={{ height: 52 }}
          >
            Xác nhận cập nhật
          </Button>
        </Modal>
      </Portal>
    </View>
  );
};

export default ProfileScreen;
