import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, TouchableOpacity, View } from "react-native";
import { ActivityIndicator, Appbar, Avatar, Text } from "react-native-paper";
import { COLORS } from "../../../features/auth/screens/HomeScreen.styles";
import { orderApi } from "../../../features/auth/services/order.api";
import { getStatusConfig } from "./index";

// Timeline chuẩn
const ORDER_STEPS = ["NEW", "CONFIRMED", "PREPARING", "SHIPPING", "DELIVERED"];

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadOrder = async () => {
    try {
      const res = await orderApi.getOrderDetail(id as string);
      setOrder(res.data);
    } catch (err) {
      Alert.alert("Lỗi", "Không thể tải chi tiết đơn hàng");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancelOrder = () => {
    Alert.alert("Xác nhận", "Bạn có chắc chắn muốn hủy đơn hàng này không?", [
      { text: "Không", style: "cancel" },
      {
        text: "Hủy đơn",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await orderApi.cancelOrder(id as string);
            Alert.alert("Thông báo", res.data); // Hiện lời nhắn từ Backend
            loadOrder(); // Cập nhật lại UI sau khi hủy
          } catch (err: any) {
            Alert.alert(
              "Lỗi",
              err.response?.data || "Không thể hủy đơn lúc này",
            );
          }
        },
      },
    ]);
  };

  // Logic chặn nút Hủy (Double Check với Server)
  const canCancel = () => {
    if (!order) return false;
    const isCancelableStatus = ["NEW", "CONFIRMED", "PREPARING"].includes(
      order.status,
    );
    if (order.status === "PREPARING") return true; // Cho phép gửi yêu cầu hủy

    // Tính phút
    const orderTime = new Date(order.createdAt).getTime();
    const now = new Date().getTime();
    const diffMins = Math.floor((now - orderTime) / 60000);
    return isCancelableStatus && diffMins <= 30;
  };

  if (loading)
    return <ActivityIndicator style={{ flex: 1 }} color={COLORS.amber} />;
  if (!order) return null;

  const currentStepIndex = ORDER_STEPS.indexOf(order.status);
  const isCancelledFlow =
    order.status === "CANCELLED" || order.status === "CANCEL_REQUESTED";

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Appbar.Header style={{ backgroundColor: COLORS.surface, elevation: 0 }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content
          title={`Đơn #${order.id}`}
          titleStyle={{ fontWeight: "900", fontSize: 18 }}
        />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {/* KHỐI 1: TIMELINE THEO DÕI */}
        <View
          style={{
            backgroundColor: COLORS.surface,
            padding: 20,
            borderRadius: 24,
            elevation: 2,
            marginBottom: 20,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "800",
              marginBottom: 20,
              color: COLORS.textDark,
            }}
          >
            TRẠNG THÁI ĐƠN HÀNG
          </Text>

          {isCancelledFlow ? (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Avatar.Icon
                size={40}
                icon={order.status === "CANCELLED" ? "cancel" : "clock-alert"}
                color="#FFF"
                style={{
                  backgroundColor:
                    order.status === "CANCELLED" ? "#EF4444" : "#F59E0B",
                }}
              />
              <View style={{ marginLeft: 16 }}>
                <Text
                  style={{
                    fontWeight: "bold",
                    fontSize: 16,
                    color: COLORS.textDark,
                  }}
                >
                  {order.status === "CANCELLED"
                    ? "Đơn hàng đã bị hủy"
                    : "Đang chờ Shop xác nhận hủy"}
                </Text>
                <Text
                  style={{
                    color: COLORS.textMuted,
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  Phương thức: COD
                </Text>
              </View>
            </View>
          ) : (
            ORDER_STEPS.map((step, index) => {
              const isActive = index <= currentStepIndex;
              const isLastStep = index === ORDER_STEPS.length - 1;
              const stepCfg = getStatusConfig(step);

              return (
                <View
                  key={step}
                  style={{ flexDirection: "row", alignItems: "flex-start" }}
                >
                  <View style={{ alignItems: "center", width: 30 }}>
                    {/* Chấm tròn */}
                    <View
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 8,
                        backgroundColor: isActive ? COLORS.amber : "#E2E8F0",
                        zIndex: 10,
                      }}
                    />
                    {/* Kẻ vạch dọc */}
                    {!isLastStep && (
                      <View
                        style={{
                          width: 2,
                          height: 40,
                          backgroundColor:
                            isActive && index < currentStepIndex
                              ? COLORS.amber
                              : "#E2E8F0",
                          marginTop: -4,
                          marginBottom: -4,
                        }}
                      />
                    )}
                  </View>
                  <View
                    style={{
                      paddingLeft: 12,
                      paddingBottom: 30,
                      flex: 1,
                      marginTop: -2,
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: isActive ? "800" : "500",
                        color: isActive ? COLORS.textDark : COLORS.textMuted,
                        fontSize: 15,
                      }}
                    >
                      {stepCfg.label}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* KHỐI 2: THÔNG TIN CHI TIẾT */}
        <View
          style={{
            backgroundColor: COLORS.surface,
            padding: 20,
            borderRadius: 24,
            elevation: 2,
          }}
        >
          <Text style={{ fontWeight: "800", marginBottom: 12 }}>
            Người nhận
          </Text>
          <Text style={{ color: COLORS.textMuted }}>
            {order.recipientName} - {order.phone}
          </Text>
          <Text style={{ color: COLORS.textMuted, marginTop: 4 }}>
            {order.address}
          </Text>

          <View
            style={{
              height: 1,
              backgroundColor: "#F1F5F9",
              marginVertical: 16,
            }}
          />

          <Text style={{ fontWeight: "800", marginBottom: 12 }}>Sản phẩm</Text>
          {order.items?.map((it: any) => (
            <View
              key={it.id}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <Text style={{ flex: 1, color: COLORS.textMuted }}>
                {it.quantity}x {it.product.name}
              </Text>
              <Text style={{ fontWeight: "600" }}>
                {(it.priceAtPurchase * it.quantity).toLocaleString()} ₫
              </Text>
            </View>
          ))}

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 16,
              paddingTop: 16,
              borderTopWidth: 1,
              borderTopColor: "#F1F5F9",
            }}
          >
            <Text style={{ fontWeight: "800", fontSize: 16 }}>
              Tổng thanh toán:
            </Text>
            <Text
              style={{
                fontWeight: "900",
                fontSize: 18,
                color: COLORS.amberDark,
              }}
            >
              {order.totalAmount?.toLocaleString()} ₫
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* NÚT HỦY DƯỚI ĐÁY MÀN HÌNH */}
      {canCancel() && (
        <View
          style={{
            padding: 20,
            backgroundColor: COLORS.surface,
            borderTopWidth: 1,
            borderTopColor: "#F1F5F9",
          }}
        >
          <TouchableOpacity
            style={{
              padding: 16,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: "#EF4444",
              alignItems: "center",
            }}
            onPress={handleCancelOrder}
          >
            <Text style={{ color: "#EF4444", fontWeight: "bold" }}>
              Hủy đơn hàng
            </Text>
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 11,
              color: COLORS.textMuted,
              textAlign: "center",
              marginTop: 8,
            }}
          >
            {order.status === "PREPARING"
              ? "Shop đang chuẩn bị hàng, hệ thống sẽ gửi Yêu cầu hủy."
              : "Bạn có thể hủy đơn trong vòng 30 phút sau khi đặt."}
          </Text>
        </View>
      )}
    </View>
  );
}
