import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import { FlatList, StatusBar, TouchableOpacity, View } from "react-native";
import { ActivityIndicator, Appbar, Text } from "react-native-paper";
import { COLORS } from "../../../features/auth/screens/HomeScreen.styles";
import { orderApi } from "../../../features/auth/services/order.api";

// Hàm hỗ trợ đổi màu theo trạng thái
export const getStatusConfig = (status: string) => {
  switch (status) {
    case "NEW":
      return { label: "Đơn hàng mới", color: COLORS.amber };
    case "CONFIRMED":
      return { label: "Đã xác nhận", color: "#3B82F6" };
    case "PREPARING":
      return { label: "Shop đang chuẩn bị", color: COLORS.amberDark };
    case "SHIPPING":
      return { label: "Đang giao hàng", color: "#8B5CF6" };
    case "DELIVERED":
      return { label: "Giao thành công", color: "#10B981" };
    case "CANCELLED":
      return { label: "Đã hủy", color: "#EF4444" };
    case "CANCEL_REQUESTED":
      return { label: "Chờ hủy", color: "#F59E0B" };
    default:
      return { label: "Đang xử lý", color: COLORS.textMuted };
  }
};

export default function OrderHistoryScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // useFocusEffect giúp load lại data mỗi khi màn hình này hiện lên (ví dụ sau khi vừa đặt hàng xong)
  useFocusEffect(
    useCallback(() => {
      const fetchOrders = async () => {
        try {
          const res = await orderApi.getMyOrders();
          setOrders(res.data);
        } catch (err) {
          console.log(err);
        } finally {
          setLoading(false);
        }
      };
      fetchOrders();
    }, []),
  );

  const renderOrder = ({ item }: { item: any }) => {
    const statusCfg = getStatusConfig(item.status);
    return (
      <TouchableOpacity
        style={{
          backgroundColor: COLORS.surface,
          padding: 16,
          borderRadius: 20,
          marginBottom: 16,
          elevation: 2,
        }}
        activeOpacity={0.8}
        onPress={() => router.push(`/orders/${item.id}` as any)}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 12,
            borderBottomWidth: 1,
            borderBottomColor: "#F1F5F9",
            paddingBottom: 12,
          }}
        >
          <Text style={{ fontWeight: "800", color: COLORS.textDark }}>
            Đơn #{item.id}
          </Text>
          <Text
            style={{ color: statusCfg.color, fontWeight: "700", fontSize: 13 }}
          >
            {statusCfg.label}
          </Text>
        </View>
        <Text style={{ color: COLORS.textMuted, marginBottom: 4 }}>
          Tổng tiền:{" "}
          <Text style={{ color: COLORS.amberDark, fontWeight: "bold" }}>
            {item.totalAmount?.toLocaleString()} ₫
          </Text>
        </Text>
        <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>
          Đặt lúc: {new Date(item.createdAt).toLocaleString("vi-VN")}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <Appbar.Header style={{ backgroundColor: COLORS.surface }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content
          title="Lịch sử mua hàng"
          titleStyle={{ fontWeight: "900", color: COLORS.textDark }}
        />
      </Appbar.Header>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 50 }} color={COLORS.amber} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", marginTop: 50 }}>
              Bạn chưa có đơn hàng nào.
            </Text>
          }
        />
      )}
    </View>
  );
}
