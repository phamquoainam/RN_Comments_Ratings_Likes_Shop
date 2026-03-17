import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StatusBar,
  TouchableOpacity,
  View,
} from "react-native";
import { Avatar, Badge, IconButton, Searchbar, Text } from "react-native-paper";
import { useAuthStore } from "../../../store/useAuthStore";
import { useCartStore } from "../../../store/useCartStore";
import { homeApi } from "../services/home.api";

import { COLORS, styles } from "./HomeScreen.styles";

interface Product {
  id: number | string;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: number | string;
  soldQuantity?: number;
  discountPercentage?: number;
}

interface Category {
  id: number | string;
  name: string;
  icon: string;
}

const HomeScreen = () => {
  // Lấy dữ liệu user để dùng sau này nếu cần (ví dụ hiển thị tên ở banner)
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const cartItems = useCartStore((state) => state.items);
  const totalCartItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [displayProducts, setDisplayProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | number>(
    "all",
  );

  const [isExpandedBestSellers, setIsExpandedBestSellers] = useState(false);
  const [bestSellersPage, setBestSellersPage] = useState(1);
  const BEST_SELLERS_PER_PAGE = 6;

  const totalBestSellerPages = Math.ceil(
    bestSellers.length / BEST_SELLERS_PER_PAGE,
  );
  const currentBestSellers = isExpandedBestSellers
    ? bestSellers.slice(
        (bestSellersPage - 1) * BEST_SELLERS_PER_PAGE,
        bestSellersPage * BEST_SELLERS_PER_PAGE,
      )
    : bestSellers;

  // --- LOGIC FETCH DỮ LIỆU ---
  const fetchCategories = async () => {
    try {
      const res = await homeApi.getCategories();
      setCategories([
        { id: "all", name: "Khám phá", icon: "compass-outline" },
        ...res.data,
      ]);
    } catch (err) {
      console.log("Lỗi tải danh mục:", err);
    }
  };

  const fetchBestSellers = async () => {
    try {
      const res = await homeApi.getBestSellers();
      const data = res.data.content || res.data;
      setBestSellers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Lỗi tải Best Sellers:", err);
    }
  };

  const fetchMainData = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchQuery,
        categoryId: selectedCategory === "all" ? undefined : selectedCategory,
      };

      const res =
        selectedCategory === "all" && !searchQuery
          ? await homeApi.getHotDeals()
          : await homeApi.getProducts(params);

      const productsArray = res.data.content || res.data;
      setDisplayProducts(Array.isArray(productsArray) ? productsArray : []);
    } catch (err) {
      console.log("Lỗi tải dữ liệu:", err);
      setDisplayProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchBestSellers();
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => fetchMainData(), 500);
    return () => clearTimeout(handler);
  }, [searchQuery, selectedCategory]);

  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle("dark-content");
      StatusBar.setBackgroundColor(COLORS.surface);
      StatusBar.setTranslucent(false);
    }, []),
  );

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  // --- RENDER COMPONENTS ---
  const renderCategoryItem = ({ item }: { item: Category }) => {
    const isSelected = selectedCategory === item.id;
    return (
      <TouchableOpacity
        onPress={() => setSelectedCategory(item.id)}
        activeOpacity={0.7}
        style={styles.categoryContainer}
      >
        <View
          style={[
            styles.categoryIconWrap,
            {
              backgroundColor: isSelected ? COLORS.amber : COLORS.surface,
              borderColor: isSelected ? COLORS.amber : "#F1F5F9",
            },
            isSelected && styles.shadowSoft,
          ]}
        >
          <Avatar.Icon
            size={32}
            icon={item.icon || "diamond-outline"}
            style={{ backgroundColor: "transparent" }}
            color={isSelected ? COLORS.surface : COLORS.textMuted}
          />
        </View>
        <Text
          numberOfLines={1}
          style={[
            styles.categoryText,
            {
              color: isSelected ? COLORS.textDark : COLORS.textMuted,
              fontWeight: isSelected ? "700" : "500",
            },
          ]}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderBestSellerCard = (item: Product, isExpanded: boolean = false) => {
    const discount = item.discountPercentage || 0;
    const discountedPrice = item.price * (1 - discount / 100);

    return (
      <TouchableOpacity
        key={`best-${item.id}`}
        onPress={() => router.push(`/product/${item.id}` as any)}
        activeOpacity={0.85}
        style={[
          styles.bestSellerCard,
          styles.shadowMedium,
          isExpanded
            ? { width: "48%", marginBottom: 16, marginRight: 0, marginLeft: 0 }
            : { width: 160, marginRight: 15 },
        ]}
      >
        <View style={styles.imageContainerWrap}>
          <Image
            source={{ uri: item.image || "https://via.placeholder.com/300" }}
            style={[styles.bestSellerImage, { height: 160 }]}
            resizeMode="cover"
          />
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>HOT</Text>
          </View>
        </View>

        <View style={[styles.productInfo, { padding: 10 }]}>
          <Text
            numberOfLines={2}
            style={[styles.productName, { height: 40, lineHeight: 20 }]}
          >
            {item.name}
          </Text>
          <View style={{ marginTop: 4 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{ fontSize: 16, fontWeight: "bold", color: "#EF4444" }}
              >
                {discountedPrice.toLocaleString()} ₫
              </Text>
            </View>
            {discount > 0 && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 2,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: COLORS.textMuted,
                    textDecorationLine: "line-through",
                  }}
                >
                  {item.price?.toLocaleString()} ₫
                </Text>
                <View
                  style={{
                    backgroundColor: "#FEE2E2",
                    paddingHorizontal: 4,
                    borderRadius: 4,
                    marginLeft: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      color: "#EF4444",
                      fontWeight: "bold",
                    }}
                  >
                    -{discount}%
                  </Text>
                </View>
              </View>
            )}
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 8,
            }}
          >
            <Text style={{ fontSize: 12, color: COLORS.textMuted }}>
              Đã bán {item.soldQuantity || 0}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProductItem = ({ item }: { item: Product }) => {
    const discount = item.discountPercentage || 0;
    const discountedPrice = item.price * (1 - discount / 100);

    return (
      <TouchableOpacity
        onPress={() => router.push(`/product/${item.id}` as any)}
        activeOpacity={0.85}
        style={[styles.productCard, styles.shadowSoft]}
      >
        <View style={styles.imageContainerWrap}>
          <Image
            source={{ uri: item.image || "https://via.placeholder.com/300" }}
            style={styles.productImage}
            resizeMode="cover"
          />
        </View>

        <View style={[styles.productInfo, { padding: 10 }]}>
          <Text
            numberOfLines={2}
            style={[styles.productName, { height: 40, lineHeight: 20 }]}
          >
            {item.name}
          </Text>

          <View style={{ marginTop: 6, flex: 1, justifyContent: "flex-end" }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{ fontSize: 16, fontWeight: "bold", color: "#EF4444" }}
              >
                {discountedPrice.toLocaleString()} ₫
              </Text>
            </View>

            {discount > 0 ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 2,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: COLORS.textMuted,
                    textDecorationLine: "line-through",
                  }}
                >
                  {item.price?.toLocaleString()} ₫
                </Text>
                <View
                  style={{
                    backgroundColor: "#FEE2E2",
                    paddingHorizontal: 4,
                    paddingVertical: 1,
                    borderRadius: 4,
                    marginLeft: 6,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      color: "#EF4444",
                      fontWeight: "bold",
                    }}
                  >
                    -{discount}%
                  </Text>
                </View>
              </View>
            ) : (
              <View style={{ height: 16, marginTop: 2 }} />
            )}

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <Text style={{ fontSize: 12, color: COLORS.textMuted }}>
                Đã bán {item.soldQuantity || 0}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.surface}
        translucent={false}
      />

      {/* HEADER MỚI: TITLE BÊN TRÁI, TÌM KIẾM Ở GIỮA, GIỎ HÀNG BÊN PHẢI */}
      <View
        style={[
          styles.headerWrap,
          {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: "#F1F5F9",
          },
        ]}
      >
        {/* Phần Title (Bên trái) */}
        <View style={{ marginRight: 10 }}>
          <Text style={[styles.brandTitle, { fontSize: 20 }]}>Tech&Fas</Text>
        </View>

        {/* Phần Thanh tìm kiếm (Ở giữa, chiếm phần lớn không gian) */}
        <View style={{ flex: 1 }}>
          <Searchbar
            placeholder="Tìm kiếm..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={{
              height: 40,
              backgroundColor: "#F1F5F9",
              borderRadius: 8,
              elevation: 0,
            }}
            inputStyle={{
              padding: 0,
              minHeight: 0,
              fontSize: 14,
              alignSelf: "center",
            }}
            iconColor={COLORS.textMuted}
            // Ẩn nút xóa khi chưa nhập gì để giao diện gọn gàng hơn
            clearIcon={searchQuery ? "close-circle" : undefined}
          />
        </View>

        {/* Nút Giỏ hàng (Ngoài cùng bên phải) */}
        <View style={{ marginLeft: 10 }}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/cart" as any)}
            style={{ position: "relative" }}
          >
            <IconButton
              icon="cart-outline"
              iconColor={COLORS.textDark}
              size={26}
              style={{ margin: 0 }}
            />
            {totalCartItems > 0 && (
              <Badge style={styles.cartBadge} size={18}>
                {totalCartItems}
              </Badge>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={displayProducts}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        keyExtractor={(item) => `prod-${item.id}`}
        renderItem={renderProductItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listContent, { paddingBottom: 100 }]}
        ListHeaderComponent={
          <View>
            {/* Đã gỡ bỏ khối tìm kiếm cũ ở đây */}

            <View style={styles.bannerWrap}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={[styles.bannerCard, styles.shadowStrong]}
              >
                <View style={styles.bannerDecor1} />
                <View style={styles.bannerDecor2} />
                <View style={styles.bannerContent}>
                  <Text style={styles.bannerTitle}>
                    Bộ Sưu Tập{"\n"}Thu Đông 26
                  </Text>
                  <Text style={styles.bannerSub}>
                    Định hình phong cách đẳng cấp
                  </Text>
                  <View style={styles.bannerBtn}>
                    <Text style={styles.bannerBtnText}>Khám phá ngay</Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.categorySection}>
              <FlatList
                data={categories}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 24 }}
                renderItem={renderCategoryItem}
              />
            </View>

            {selectedCategory === "all" &&
              !searchQuery &&
              bestSellers.length > 0 && (
                <View style={styles.sectionWrap}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Được Săn Đón Nhất</Text>
                    <TouchableOpacity
                      onPress={() => {
                        setIsExpandedBestSellers(!isExpandedBestSellers);
                        setBestSellersPage(1);
                      }}
                    >
                      <Text style={styles.seeAllText}>
                        {isExpandedBestSellers ? "Thu gọn" : "Xem tất cả"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {!isExpandedBestSellers ? (
                    <FlatList
                      horizontal
                      data={bestSellers}
                      keyExtractor={(item) => `best-${item.id}`}
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{
                        paddingHorizontal: 24,
                        paddingBottom: 16,
                      }}
                      renderItem={({ item }) =>
                        renderBestSellerCard(item, false)
                      }
                    />
                  ) : (
                    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                        }}
                      >
                        {currentBestSellers.map((item) =>
                          renderBestSellerCard(item, true),
                        )}
                      </View>

                      {totalBestSellerPages > 1 && (
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "center",
                            alignItems: "center",
                            marginTop: 10,
                          }}
                        >
                          {Array.from({ length: totalBestSellerPages }).map(
                            (_, index) => {
                              const page = index + 1;
                              const isActive = page === bestSellersPage;
                              return (
                                <TouchableOpacity
                                  key={`page-${page}`}
                                  onPress={() => setBestSellersPage(page)}
                                  style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 16,
                                    backgroundColor: isActive
                                      ? COLORS.amber
                                      : "#F1F5F9",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    marginHorizontal: 4,
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: isActive
                                        ? COLORS.textDark
                                        : COLORS.textMuted,
                                      fontWeight: isActive ? "bold" : "500",
                                    }}
                                  >
                                    {page}
                                  </Text>
                                </TouchableOpacity>
                              );
                            },
                          )}
                        </View>
                      )}
                    </View>
                  )}
                </View>
              )}

            <View style={styles.gridHeaderWrap}>
              <Text style={styles.sectionTitle}>
                {selectedCategory === "all" && !searchQuery
                  ? "Gợi Ý Nổi Bật"
                  : "Kết Quả Tìm Kiếm"}
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            {loading ? (
              <ActivityIndicator color={COLORS.amber} size="large" />
            ) : (
              <View style={{ alignItems: "center" }}>
                <Avatar.Icon
                  size={80}
                  icon="layers-off-outline"
                  color="#CBD5E1"
                  style={{ backgroundColor: "transparent" }}
                />
                <Text style={styles.emptyText}>
                  Chưa tìm thấy tuyệt tác nào.
                </Text>
              </View>
            )}
          </View>
        }
      />

      {/* FOOTER - ĐÃ THÊM CHỨC NĂNG CHUYỂN TRANG PROFILE */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: COLORS.surface,
          flexDirection: "row",
          justifyContent: "space-around",
          paddingVertical: 10,
          paddingBottom: 25,
          borderTopWidth: 1,
          borderTopColor: "#F1F5F9",
          elevation: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
        }}
      >
        <TouchableOpacity
          style={{ alignItems: "center", justifyContent: "center" }}
          onPress={() => {}}
        >
          <Avatar.Icon
            size={36}
            icon="home"
            color={COLORS.amberDark}
            style={{ backgroundColor: "transparent", margin: -4 }}
          />
          <Text
            style={{
              fontSize: 11,
              color: COLORS.amberDark,
              fontWeight: "bold",
            }}
          >
            Trang chủ
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.5,
          }}
          disabled
        >
          <Avatar.Icon
            size={36}
            icon="view-grid-outline"
            color={COLORS.textMuted}
            style={{ backgroundColor: "transparent", margin: -4 }}
          />
          <Text
            style={{ fontSize: 11, color: COLORS.textMuted, fontWeight: "500" }}
          >
            Danh mục
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.5,
          }}
          disabled
        >
          <Avatar.Icon
            size={36}
            icon="bell-outline"
            color={COLORS.textMuted}
            style={{ backgroundColor: "transparent", margin: -4 }}
          />
          <Text
            style={{ fontSize: 11, color: COLORS.textMuted, fontWeight: "500" }}
          >
            Thông báo
          </Text>
        </TouchableOpacity>

        {/* Nút Hồ sơ: Đã thay đổi opacity thành 1 và đổi màu biểu tượng theo ý muốn của bạn (có thể giữ nguyên màu xám nếu muốn nó trông không active) */}
        <TouchableOpacity
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 1, // Đổi từ 0.5 thành 1 để nhìn rõ hơn
          }}
          onPress={() => router.push("/profile" as any)}
        >
          <Avatar.Icon
            size={36}
            icon="account-outline"
            color={COLORS.textMuted}
            style={{ backgroundColor: "transparent", margin: -4 }}
          />
          <Text
            style={{ fontSize: 11, color: COLORS.textMuted, fontWeight: "500" }}
          >
            Hồ sơ
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HomeScreen;
