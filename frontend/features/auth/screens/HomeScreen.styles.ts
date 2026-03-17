import { Dimensions, StyleSheet } from "react-native";

const { width } = Dimensions.get("window");

// Xuất bảng màu để có thể dùng inline trong logic nếu cần
export const COLORS = {
  amber: "#FFB000", // Vàng hổ phách tươi hơn
  amberDark: "#B45F06", // Vàng đậm, trầm ấm
  lightGoldenrod: "#FFFDF2", // Vàng kem cực nhạt, gần như trắng ngà
  surface: "#FFFFFF", // Trắng tinh cho nền chính
  background: "#F9FAFB", // Xám siêu nhạt cho nền ngoài
  textDark: "#1E293B", // Xám than cực đậm (gần đen nhưng mềm hơn)
  textMuted: "#64748B", // Xám ghi cho text phụ
  error: "#EF4444",
};

export const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
  },
  greetingText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontFamily: "System",
    marginBottom: 2,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: COLORS.amberDark,
    letterSpacing: -0.5,
  },
  searchWrap: {
    paddingHorizontal: 24,
    backgroundColor: COLORS.surface,
    paddingBottom: 16,
  },
  searchInput: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    height: 52,
  },
  searchText: {
    fontSize: 15,
    fontFamily: "System",
  },
  bannerWrap: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    backgroundColor: COLORS.surface,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  bannerCard: {
    backgroundColor: COLORS.amber,
    borderRadius: 24,
    height: 160,
    overflow: "hidden",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  bannerContent: {
    zIndex: 10,
  },
  bannerTitle: {
    color: COLORS.surface,
    fontSize: 22,
    fontWeight: "900",
    lineHeight: 28,
    marginBottom: 6,
  },
  bannerSub: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    marginBottom: 16,
  },
  bannerBtn: {
    backgroundColor: COLORS.surface,
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  bannerBtnText: {
    color: COLORS.amberDark,
    fontWeight: "800",
    fontSize: 12,
  },
  bannerDecor1: {
    position: "absolute",
    right: -40,
    top: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  bannerDecor2: {
    position: "absolute",
    right: 60,
    bottom: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  categorySection: {
    paddingVertical: 24,
    backgroundColor: COLORS.lightGoldenrod,
  },
  categoryContainer: {
    alignItems: "center",
    marginRight: 24,
    width: 70,
  },
  categoryIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 12,
    textAlign: "center",
    letterSpacing: 0.2,
  },
  sectionWrap: {
    paddingTop: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.textDark,
    letterSpacing: -0.3,
  },
  seeAllText: {
    color: COLORS.amberDark,
    fontSize: 13,
    fontWeight: "700",
  },
  bestSellerCard: {
    width: 160,
    marginRight: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    overflow: "hidden",
  },
  imageContainerWrap: {
    position: "relative",
    backgroundColor: "#F1F5F9",
  },
  bestSellerImage: {
    width: "100%",
    height: 160,
  },
  badgeContainer: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: COLORS.textDark,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: COLORS.surface,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textDark,
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.amberDark,
  },
  gridHeaderWrap: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  listContent: {
    paddingBottom: 60,
  },
  productCard: {
    width: (width - 64) / 2,
    marginBottom: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: 180,
  },
  productPriceLg: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.amberDark,
  },
  productPriceOld: {
    fontSize: 12,
    color: COLORS.textMuted,
    textDecorationLine: "line-through",
    marginTop: 2,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 12,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  soldText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  addButton: {
    backgroundColor: COLORS.amber,
    borderRadius: 12,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyWrap: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 15,
    marginTop: 12,
    fontFamily: "System",
  },
  shadowSoft: {
    shadowColor: "#94A3B8",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  shadowMedium: {
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  shadowStrong: {
    shadowColor: COLORS.amberDark,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },

  cartBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: COLORS.error, // Màu đỏ nổi bật
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 10,
  },
});
