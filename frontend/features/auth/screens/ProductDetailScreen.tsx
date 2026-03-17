import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  View,
} from "react-native";
import { Avatar, Badge, IconButton, Text } from "react-native-paper";
import { useCartStore } from "../../../store/useCartStore";
import { homeApi } from "../services/home.api";
import { COLORS, styles } from "./ProductDetail.styles";

// 1. CẬP NHẬT INTERFACE THEO ĐÚNG BACKEND
interface ProductVariant {
  id: number;
  color: string;
  size: string;
  stock: number;
  soldQuantity: number;
}

interface ProductDetail {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number; // Tổng tồn (A)
  soldQuantity?: number; // Tổng bán (A)
  discountPercentage?: number;
  rating?: number;
  reviewsCount?: number;
  variants?: ProductVariant[]; // Bổ sung mảng Biến thể từ API trả về
}

const ProductDetailScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [item, setItem] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // --- STATE CHO BOTTOM SHEET ---
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [actionType, setActionType] = useState<"cart" | "buy">("cart");

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  // 2. LẤY MẢNG VARIANTS THỰC TẾ TỪ API (Không dùng Mock Data nữa)
  const variants = item?.variants || [];

  // Lọc ra các Màu và Size duy nhất có trong DB của sản phẩm này
  const availableColors = Array.from(new Set(variants.map((v) => v.color)));
  const availableSizes = Array.from(new Set(variants.map((v) => v.size)));

  const addToCart = useCartStore((state) => state.addToCart);
  const cartItems = useCartStore((state) => state.items);
  const totalCartItems = cartItems.reduce(
    (total, cartItem) => total + cartItem.quantity,
    0,
  );

  const scaleAnim = useRef(new Animated.Value(1)).current;

  // 3. LOGIC TÍNH TOÁN ĐỘNG (A, B, C) DỰA TRÊN DỮ LIỆU THỰC
  const currentStats = useMemo(() => {
    if (!item) return { stock: 0, sold: 0 };

    let filteredVariants = variants;

    // Chốt cả 2 (Màu + Size) -> Lấy chính xác combo
    if (selectedColor && selectedSize) {
      const exactVariant = variants.find(
        (v) => v.color === selectedColor && v.size === selectedSize,
      );
      return exactVariant
        ? { stock: exactVariant.stock, sold: exactVariant.soldQuantity }
        : { stock: 0, sold: 0 };
    }
    // Logic B: Chỉ chọn màu -> Tổng của màu đó
    else if (selectedColor) {
      filteredVariants = variants.filter((v) => v.color === selectedColor);
    }
    // Logic C: Chỉ chọn Size -> Tổng của size đó
    else if (selectedSize) {
      filteredVariants = variants.filter((v) => v.size === selectedSize);
    }
    // Logic A: Chưa chọn gì -> Lấy tổng của sản phẩm
    else {
      return { stock: item.stock, sold: item.soldQuantity || 0 };
    }

    // Cộng dồn
    const totalStock = filteredVariants.reduce((sum, v) => sum + v.stock, 0);
    const totalSold = filteredVariants.reduce(
      (sum, v) => sum + v.soldQuantity,
      0,
    );
    return { stock: totalStock, sold: totalSold };
  }, [selectedColor, selectedSize, item, variants]);

  // Giới hạn số lượng không vượt quá tồn kho
  useEffect(() => {
    if (quantity > currentStats.stock && currentStats.stock > 0) {
      setQuantity(currentStats.stock);
    } else if (currentStats.stock === 0) {
      setQuantity(1);
    }
  }, [currentStats.stock]);

  useEffect(() => {
    if (totalCartItems > 0) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.4,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [totalCartItems]);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await homeApi.getProductDetail(id as string);
        setItem(res.data);
      } catch (err) {
        Alert.alert("Lỗi", "Không thể tải chi tiết sản phẩm");
        router.back();
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleOpenBottomSheet = (type: "cart" | "buy") => {
    setActionType(type);
    setShowBottomSheet(true);
  };

  const handleConfirmAction = () => {
    if (!item) return;

    if (!selectedColor || !selectedSize) {
      Alert.alert("Thông báo", "Vui lòng chọn đầy đủ Màu sắc và Kích thước!");
      return;
    }

    if (currentStats.stock <= 0) {
      Alert.alert("Thông báo", "Phân loại hàng này hiện đang tạm hết.");
      return;
    }

    // Gửi thông tin phân loại thực tế vào Giỏ hàng
    const cartItemData = {
      ...item,
      quantity: quantity,
      selectedColor: selectedColor,
      selectedSize: selectedSize,
      // Lấy thêm ID của variant để lúc thanh toán Backend trừ kho cho chuẩn
      variantId: variants.find(
        (v) => v.color === selectedColor && v.size === selectedSize,
      )?.id,
    };

    addToCart(cartItemData);
    setShowBottomSheet(false);

    if (actionType === "buy") {
      router.push("/cart" as any);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: COLORS.surface,
        }}
      >
        <ActivityIndicator color={COLORS.amber} size="large" />
      </View>
    );
  }

  const originalPrice = item?.price || 0;
  const discount = item?.discountPercentage || 0;
  const currentPrice = originalPrice * (1 - discount / 100);

  return (
    <View style={styles.mainContainer}>
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      {/* HEADER */}
      <View
        style={{
          position: "absolute",
          top: 45,
          left: 10,
          right: 10,
          zIndex: 10,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <IconButton
          icon="arrow-left"
          size={24}
          iconColor={COLORS.textDark}
          style={{ backgroundColor: "rgba(255, 255, 255, 0.85)" }}
          onPress={() => router.back()}
        />
        <View style={{ flexDirection: "row" }}>
          <IconButton
            icon="share-variant-outline"
            size={24}
            iconColor={COLORS.textDark}
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.85)",
              marginRight: 5,
            }}
            onPress={() => {}}
          />
          <TouchableOpacity
            style={{ position: "relative", justifyContent: "center" }}
            activeOpacity={0.8}
            onPress={() => router.push("/cart" as any)}
          >
            <IconButton
              icon="cart-outline"
              size={24}
              iconColor={COLORS.textDark}
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.85)",
                margin: 0,
              }}
            />
            {totalCartItems > 0 && (
              <Animated.View
                style={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  transform: [{ scale: scaleAnim }],
                }}
              >
                <Badge
                  size={18}
                  style={{
                    backgroundColor: "#EF4444",
                    color: "white",
                    fontWeight: "bold",
                  }}
                >
                  {totalCartItems}
                </Badge>
              </Animated.View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        style={{ flex: 1 }}
      >
        <View style={{ position: "relative" }}>
          <Image
            source={{ uri: item?.image || "https://via.placeholder.com/600" }}
            style={{ width: "100%", height: 420 }}
            resizeMode="cover"
          />
          {discount > 0 && (
            <View
              style={{
                position: "absolute",
                bottom: 15,
                right: 15,
                backgroundColor: "#EF4444",
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 8,
              }}
            >
              <Text
                style={{ color: "white", fontWeight: "bold", fontSize: 16 }}
              >
                -{discount}%
              </Text>
            </View>
          )}
        </View>

        <View style={{ padding: 20, backgroundColor: COLORS.surface }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-end",
              marginBottom: 12,
            }}
          >
            <Text
              style={{ fontSize: 26, fontWeight: "bold", color: "#EF4444" }}
            >
              {currentPrice.toLocaleString()} ₫
            </Text>
            {discount > 0 && (
              <Text
                style={{
                  fontSize: 16,
                  color: "#94A3B8",
                  textDecorationLine: "line-through",
                  marginLeft: 12,
                  marginBottom: 4,
                }}
              >
                {originalPrice.toLocaleString()} ₫
              </Text>
            )}
          </View>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: COLORS.textDark,
              lineHeight: 28,
              marginBottom: 10,
            }}
          >
            {item?.name}
          </Text>
          <View
            style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}
          >
            <Text
              style={{ color: "#F59E0B", fontWeight: "bold", marginRight: 4 }}
            >
              {item?.rating || "4.9"}
            </Text>
            <Avatar.Icon
              size={18}
              icon="star"
              color="#F59E0B"
              style={{ backgroundColor: "transparent", margin: -4 }}
            />
            <Text
              style={{ color: COLORS.textMuted, fontSize: 13, marginLeft: 2 }}
            >
              ({item?.reviewsCount || "120"})
            </Text>
            <View
              style={{
                width: 1,
                height: 12,
                backgroundColor: "#CBD5E1",
                marginHorizontal: 12,
              }}
            />
            <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>
              Đã bán {item?.soldQuantity || 0}
            </Text>
          </View>
        </View>

        <View
          style={{
            marginTop: 8,
            padding: 20,
            backgroundColor: COLORS.surface,
            paddingBottom: 100,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              color: COLORS.textDark,
              marginBottom: 12,
            }}
          >
            Mô tả sản phẩm
          </Text>
          <Text
            style={{
              fontSize: 15,
              color: COLORS.textMuted,
              lineHeight: 24,
              textAlign: "justify",
            }}
          >
            {item?.description || "Đang cập nhật..."}
          </Text>
        </View>
      </ScrollView>

      {/* BOTTOM ACTION BUTTONS */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: COLORS.surface,
          paddingHorizontal: 16,
          paddingVertical: 12,
          paddingBottom: 24,
          flexDirection: "row",
          borderTopWidth: 1,
          borderColor: "#F1F5F9",
        }}
      >
        <TouchableOpacity
          style={{
            width: 50,
            height: 50,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: COLORS.amber,
            borderRadius: 12,
            marginRight: 12,
          }}
          activeOpacity={0.7}
          onPress={() => handleOpenBottomSheet("cart")}
        >
          <Avatar.Icon
            size={30}
            icon="cart-plus"
            color={COLORS.amberDark}
            style={{ backgroundColor: "transparent" }}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flex: 1,
            height: 50,
            backgroundColor: COLORS.amber,
            justifyContent: "center",
            alignItems: "center",
            borderRadius: 12,
          }}
          activeOpacity={0.8}
          onPress={() => handleOpenBottomSheet("buy")}
        >
          <Text
            style={{ color: COLORS.textDark, fontSize: 16, fontWeight: "bold" }}
          >
            Sở hữu ngay
          </Text>
        </TouchableOpacity>
      </View>

      {/* BOTTOM SHEET OVERLAY */}
      <Modal
        visible={showBottomSheet}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowBottomSheet(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setShowBottomSheet(false)}
          />

          <View
            style={{
              backgroundColor: COLORS.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 20,
              paddingBottom: 40,
            }}
          >
            {/* Header của Sheet */}
            <View style={{ flexDirection: "row", marginBottom: 20 }}>
              <Image
                source={{
                  uri: item?.image || "https://via.placeholder.com/150",
                }}
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#F1F5F9",
                }}
              />
              <View
                style={{ flex: 1, marginLeft: 16, justifyContent: "center" }}
              >
                <Text
                  style={{ fontSize: 20, fontWeight: "bold", color: "#EF4444" }}
                >
                  {currentPrice.toLocaleString()} ₫
                </Text>
                {/* HIỂN THỊ ĐỘNG KHO VÀ ĐÃ BÁN */}
                <Text
                  style={{
                    color: COLORS.textMuted,
                    fontSize: 13,
                    marginTop: 4,
                  }}
                >
                  Kho: {currentStats.stock} | Đã bán: {currentStats.sold}
                </Text>
              </View>
              <IconButton
                icon="close-circle"
                size={26}
                iconColor={COLORS.textMuted}
                style={{ margin: 0, alignSelf: "flex-start" }}
                onPress={() => setShowBottomSheet(false)}
              />
            </View>

            {/* Chọn Màu Sắc - Render từ mảng availableColors */}
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: COLORS.textDark,
                marginBottom: 12,
              }}
            >
              Màu sắc
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                marginBottom: 20,
              }}
            >
              {availableColors.length > 0 ? (
                availableColors.map((color) => {
                  const isSelected = selectedColor === color;
                  return (
                    <TouchableOpacity
                      key={color}
                      activeOpacity={0.8}
                      onPress={() => setSelectedColor(color)}
                      style={{
                        backgroundColor: isSelected ? "#FEF3C7" : "#F1F5F9",
                        borderColor: isSelected ? COLORS.amber : "transparent",
                        borderWidth: 1,
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        borderRadius: 8,
                        marginRight: 10,
                        marginBottom: 10,
                      }}
                    >
                      <Text
                        style={{
                          color: isSelected
                            ? COLORS.amberDark
                            : COLORS.textDark,
                          fontWeight: isSelected ? "bold" : "500",
                        }}
                      >
                        {color}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <Text style={{ color: COLORS.textMuted }}>
                  Không có tùy chọn màu
                </Text>
              )}
            </View>

            {/* Chọn Size - Render từ mảng availableSizes */}
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: COLORS.textDark,
                marginBottom: 12,
              }}
            >
              Kích thước
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                marginBottom: 24,
              }}
            >
              {availableSizes.length > 0 ? (
                availableSizes.map((size) => {
                  const isSelected = selectedSize === size;
                  // Kiểm tra xem combo Màu đang chọn + Size này có hết hàng không
                  const variantCombo = selectedColor
                    ? variants.find(
                        (v) => v.color === selectedColor && v.size === size,
                      )
                    : null;
                  const isOutOfStock =
                    selectedColor && variantCombo && variantCombo.stock === 0;

                  return (
                    <TouchableOpacity
                      key={size}
                      activeOpacity={0.8}
                      disabled={!!isOutOfStock}
                      onPress={() => setSelectedSize(size)}
                      style={{
                        backgroundColor: isSelected ? "#FEF3C7" : "#F1F5F9",
                        borderColor: isSelected ? COLORS.amber : "transparent",
                        borderWidth: 1,
                        minWidth: 50,
                        height: 40,
                        paddingHorizontal: 10,
                        justifyContent: "center",
                        alignItems: "center",
                        borderRadius: 8,
                        marginRight: 10,
                        marginBottom: 10,
                        opacity: isOutOfStock ? 0.3 : 1,
                      }}
                    >
                      <Text
                        style={{
                          color: isSelected
                            ? COLORS.amberDark
                            : COLORS.textDark,
                          fontWeight: isSelected ? "bold" : "500",
                        }}
                      >
                        {size}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <Text style={{ color: COLORS.textMuted }}>
                  Không có tùy chọn kích thước
                </Text>
              )}
            </View>

            {/* Chọn Số lượng */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 30,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: COLORS.textDark,
                }}
              >
                Số lượng
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                  borderRadius: 8,
                }}
              >
                <IconButton
                  icon="minus"
                  size={20}
                  iconColor={quantity <= 1 ? "#CBD5E1" : COLORS.textDark}
                  onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{ margin: 0 }}
                  disabled={quantity <= 1}
                />
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "bold",
                    width: 30,
                    textAlign: "center",
                  }}
                >
                  {quantity}
                </Text>
                <IconButton
                  icon="plus"
                  size={20}
                  iconColor={
                    quantity >= currentStats.stock ? "#CBD5E1" : COLORS.textDark
                  }
                  onPress={() =>
                    setQuantity((q) => Math.min(currentStats.stock, q + 1))
                  }
                  style={{ margin: 0 }}
                  disabled={
                    currentStats.stock === 0 || quantity >= currentStats.stock
                  }
                />
              </View>
            </View>

            {/* Nút Xác Nhận */}
            <TouchableOpacity
              style={{
                backgroundColor:
                  currentStats.stock === 0 ? "#E2E8F0" : COLORS.amber,
                height: 50,
                borderRadius: 12,
                justifyContent: "center",
                alignItems: "center",
              }}
              activeOpacity={0.8}
              disabled={currentStats.stock === 0}
              onPress={handleConfirmAction}
            >
              <Text
                style={{
                  color: currentStats.stock === 0 ? "#94A3B8" : COLORS.textDark,
                  fontSize: 16,
                  fontWeight: "bold",
                }}
              >
                {currentStats.stock === 0
                  ? "Hết hàng"
                  : actionType === "cart"
                    ? "Thêm vào giỏ hàng"
                    : "Xác nhận mua ngay"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ProductDetailScreen;
