import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ActivityIndicator,
  Appbar,
  Avatar,
  Text,
  TextInput,
} from "react-native-paper";
import { useAuthStore } from "../../../store/useAuthStore";
import { useCartStore } from "../../../store/useCartStore";
import { orderApi } from "../services/order.api"; // Đảm bảo đường dẫn này đúng với file order.api.ts của bạn
import { COLORS } from "./HomeScreen.styles"; // Tận dụng lại bảng màu từ HomeScreen

const CheckoutScreen = () => {
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();

  // Tự động điền tên và SĐT nếu user đã có thông tin
  const [name, setName] = useState(user?.displayName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  // Bắt lỗi: Nếu giỏ hàng trống mà cố tình vào trang này thì đá về trang chủ
  useEffect(() => {
    if (items.length === 0) {
      router.replace("/");
    }
  }, [items]);

  const handleCheckout = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert(
        "Thiếu thông tin",
        "Vui lòng nhập đầy đủ Tên, Số điện thoại và Địa chỉ giao hàng!",
      );
      return;
    }

    // 1. Chuẩn bị dữ liệu gửi lên Spring Boot
    const payload = {
      recipientName: name,
      phone: phone,
      address: address,
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    };

    try {
      setLoading(true);
      // 2. Gọi API tạo đơn hàng
      await orderApi.checkoutOrder(payload);

      // 3. Nếu API báo thành công -> Xóa sạch giỏ hàng ở Local
      clearCart();

      Alert.alert(
        "Đặt hàng thành công!",
        "Đơn hàng của bạn đã được ghi nhận. Chúng tôi sẽ sớm giao hàng đến bạn.",
        [
          {
            text: "Xem lịch sử đơn",
            onPress: () => router.replace("/orders"), // Chuyển thẳng sang trang Lịch sử đơn hàng
          },
        ],
      );
    } catch (error: any) {
      // Ép App phải in ra lỗi chi tiết từ Server hoặc Network
      const errorDetail =
        error.response?.data?.message || error.response?.data || error.message;
      console.log("CHI TIẾT LỖI CHECKOUT:", error.response || error);
      Alert.alert("Phát hiện lỗi!", `Chi tiết: ${JSON.stringify(errorDetail)}`);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = getTotalPrice();

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <Appbar.Header
        style={{
          backgroundColor: COLORS.surface,
          elevation: 0,
          borderBottomWidth: 1,
          borderBottomColor: "#F1F5F9",
        }}
      >
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content
          title="Thanh Toán"
          titleStyle={{
            fontWeight: "900",
            color: COLORS.textDark,
            fontSize: 18,
          }}
        />
      </Appbar.Header>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
      >
        {/* 1. KHỐI ĐỊA CHỈ NHẬN HÀNG */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "800",
            color: COLORS.textDark,
            marginBottom: 16,
          }}
        >
          ĐỊA CHỈ NHẬN HÀNG
        </Text>
        <View
          style={{
            backgroundColor: COLORS.surface,
            padding: 16,
            borderRadius: 20,
            elevation: 2,
            marginBottom: 24,
          }}
        >
          <TextInput
            label="Họ và Tên người nhận"
            value={name}
            onChangeText={setName}
            mode="outlined"
            activeOutlineColor={COLORS.amber}
            style={{ backgroundColor: COLORS.surface, marginBottom: 12 }}
          />
          <TextInput
            label="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            keyboardType="phone-pad"
            activeOutlineColor={COLORS.amber}
            style={{ backgroundColor: COLORS.surface, marginBottom: 12 }}
          />
          <TextInput
            label="Địa chỉ chi tiết (Số nhà, Tên đường...)"
            value={address}
            onChangeText={setAddress}
            mode="outlined"
            multiline
            numberOfLines={3}
            activeOutlineColor={COLORS.amber}
            style={{ backgroundColor: COLORS.surface }}
          />
        </View>

        {/* 2. PHƯƠNG THỨC THANH TOÁN (FIX CỨNG LÀ COD) */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "800",
            color: COLORS.textDark,
            marginBottom: 16,
          }}
        >
          PHƯƠNG THỨC THANH TOÁN
        </Text>
        <View
          style={{
            backgroundColor: COLORS.surface,
            padding: 16,
            borderRadius: 20,
            elevation: 2,
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 24,
            borderWidth: 1.5,
            borderColor: COLORS.amber,
          }}
        >
          <Avatar.Icon
            size={40}
            icon="cash-marker"
            style={{ backgroundColor: COLORS.lightGoldenrod }}
            color={COLORS.amberDark}
          />
          <View style={{ marginLeft: 16, flex: 1 }}>
            <Text
              style={{
                fontWeight: "700",
                fontSize: 15,
                color: COLORS.textDark,
              }}
            >
              Thanh toán khi nhận hàng
            </Text>
            <Text
              style={{ color: COLORS.textMuted, fontSize: 13, marginTop: 2 }}
            >
              Thanh toán bằng tiền mặt (COD)
            </Text>
          </View>
          <Avatar.Icon
            size={24}
            icon="check-circle"
            color={COLORS.amber}
            style={{ backgroundColor: "transparent" }}
          />
        </View>

        {/* 3. TÓM TẮT ĐƠN HÀNG */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "800",
            color: COLORS.textDark,
            marginBottom: 16,
          }}
        >
          TÓM TẮT ĐƠN HÀNG
        </Text>
        <View
          style={{
            backgroundColor: COLORS.surface,
            padding: 16,
            borderRadius: 20,
            elevation: 2,
          }}
        >
          {items.map((item, index) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <Text
                style={{ flex: 1, color: COLORS.textMuted }}
                numberOfLines={1}
              >
                {item.quantity}x {item.name}
              </Text>
              <Text style={{ fontWeight: "600", color: COLORS.textDark }}>
                {(item.price * item.quantity).toLocaleString()} ₫
              </Text>
            </View>
          ))}
          <View
            style={{
              height: 1,
              backgroundColor: "#F1F5F9",
              marginVertical: 12,
            }}
          />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text style={{ color: COLORS.textMuted }}>Phí giao hàng:</Text>
            <Text style={{ fontWeight: "600", color: "#10B981" }}>
              Miễn phí
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 8,
            }}
          >
            <Text
              style={{
                fontWeight: "800",
                fontSize: 16,
                color: COLORS.textDark,
              }}
            >
              Tổng cộng:
            </Text>
            <Text
              style={{
                fontWeight: "900",
                fontSize: 20,
                color: COLORS.amberDark,
              }}
            >
              {totalAmount.toLocaleString()} ₫
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* 4. NÚT XÁC NHẬN ĐẶT HÀNG (DƯỚI CÙNG) */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: COLORS.surface,
          paddingHorizontal: 24,
          paddingVertical: 20,
          borderTopWidth: 1,
          borderTopColor: "#F1F5F9",
          elevation: 10,
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: loading ? "#E2E8F0" : COLORS.amber,
            borderRadius: 16,
            height: 56,
            justifyContent: "center",
            alignItems: "center",
            shadowColor: COLORS.amberDark,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: loading ? 0 : 0.3,
            shadowRadius: 8,
          }}
          activeOpacity={0.8}
          onPress={handleCheckout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.amberDark} />
          ) : (
            <Text
              style={{ color: COLORS.surface, fontSize: 16, fontWeight: "800" }}
            >
              Xác nhận Đặt hàng
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CheckoutScreen;
