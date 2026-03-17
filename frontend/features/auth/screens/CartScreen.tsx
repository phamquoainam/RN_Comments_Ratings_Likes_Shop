import { router } from "expo-router";
import React from "react";
import {
    FlatList,
    Image,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Appbar, Avatar, IconButton } from "react-native-paper";
import { useCartStore } from "../../../store/useCartStore"; // Đảm bảo đúng đường dẫn
import { COLORS, styles } from "./Cart.styles";

const CartScreen = () => {
  const {
    items,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    getTotalPrice,
  } = useCartStore();

  const renderCartItem = ({ item }: { item: any }) => (
    <View style={styles.cartItem}>
      <Image
        source={{ uri: item.image || "https://via.placeholder.com/150" }}
        style={styles.itemImage}
        resizeMode="cover"
      />

      <View style={styles.itemInfo}>
        <View>
          <Text numberOfLines={2} style={styles.itemName}>
            {item.name}
          </Text>
          <Text style={styles.itemPrice}>{item.price?.toLocaleString()} ₫</Text>
        </View>

        <View style={styles.actionRow}>
          {/* Nút tăng giảm số lượng */}
          <View style={styles.quantityBox}>
            <TouchableOpacity
              onPress={() => decreaseQuantity(item.id)}
              style={styles.qtyBtn}
            >
              <IconButton
                icon="minus"
                size={16}
                iconColor={COLORS.textDark}
                style={{ margin: 0 }}
              />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{item.quantity}</Text>
            <TouchableOpacity
              onPress={() => increaseQuantity(item.id)}
              style={styles.qtyBtn}
            >
              <IconButton
                icon="plus"
                size={16}
                iconColor={COLORS.textDark}
                style={{ margin: 0 }}
              />
            </TouchableOpacity>
          </View>

          {/* Nút xóa */}
          <TouchableOpacity
            onPress={() => removeFromCart(item.id)}
            style={styles.deleteBtn}
          >
            <IconButton
              icon="trash-can-outline"
              size={22}
              iconColor={COLORS.error}
              style={{ margin: 0 }}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <Appbar.Header style={styles.header}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content
          title="Giỏ Hàng Của Bạn"
          titleStyle={{
            fontWeight: "900",
            color: COLORS.textDark,
            fontSize: 18,
          }}
        />
      </Appbar.Header>

      <FlatList
        data={items}
        keyExtractor={(item) => `cart-${item.id}`}
        renderItem={renderCartItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Avatar.Icon
              size={100}
              icon="cart-outline"
              color="#CBD5E1"
              style={{ backgroundColor: "transparent" }}
            />
            <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống.</Text>
            <TouchableOpacity
              style={{
                marginTop: 24,
                paddingVertical: 12,
                paddingHorizontal: 24,
                backgroundColor: COLORS.lightGoldenrod,
                borderRadius: 20,
              }}
              onPress={() => router.push("/")}
            >
              <Text style={{ color: COLORS.amberDark, fontWeight: "700" }}>
                Tiếp tục mua sắm
              </Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* THÔNG TIN THANH TOÁN FIX CỨNG BÊN DƯỚI */}
      {items.length > 0 && (
        <View style={styles.bottomBar}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng thanh toán:</Text>
            <Text style={styles.totalAmount}>
              {getTotalPrice().toLocaleString()} ₫
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutBtn}
            activeOpacity={0.8}
            onPress={() => router.push("/checkout" as any)} // Tới màn hình thanh toán
          >
            <Text style={styles.checkoutBtnText}>Tiến hành thanh toán COD</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default CartScreen;
