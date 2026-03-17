import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    View,
} from "react-native";
import { Badge, Card, Divider, Text } from "react-native-paper";
import { orderApi } from "../services/order.api";

const OrderHistoryScreen = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await orderApi.getMyOrders();
      setOrders(res.data);
    } catch (err: any) {
      console.log("Lỗi lấy đơn hàng:", err.response?.status);
      if (err.response?.status === 401) {
        Alert.alert("Lỗi", "Phiên đăng nhập hết hạn, vui lòng đăng nhập lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "NEW":
        return "#3B82F6"; // Xanh dương
      case "SHIPPING":
        return "#F59E0B"; // Cam
      case "DELIVERED":
        return "#10B981"; // Xanh lá
      case "CANCELLED":
        return "#EF4444"; // Đỏ
      default:
        return "#6B7280";
    }
  };

  const renderItem = ({ item }: any) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.row}>
          <Text style={styles.orderId}>Đơn hàng #{item.id}</Text>
          <Badge style={{ backgroundColor: getStatusColor(item.status) }}>
            {item.status}
          </Badge>
        </View>
        <Text style={styles.date}>
          {new Date(item.createdAt).toLocaleString("vi-VN")}
        </Text>
        <Divider style={{ marginVertical: 10 }} />
        <Text style={styles.total}>
          Tổng cộng: {item.totalAmount?.toLocaleString()}đ
        </Text>
        <Text style={styles.address}>
          Giao đến: {item.recipientName} - {item.address}
        </Text>
      </Card.Content>
    </Card>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            Bạn chưa có đơn hàng nào.
          </Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", padding: 10 },
  card: { marginBottom: 12, borderRadius: 12, elevation: 2 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  orderId: { fontWeight: "bold", fontSize: 16 },
  date: { color: "#64748B", fontSize: 12 },
  total: { fontWeight: "700", color: "#1E293B", marginTop: 8 },
  address: { fontSize: 13, color: "#475569", marginTop: 4 },
});

export default OrderHistoryScreen;
