import { Dimensions, StyleSheet } from "react-native";

const { width } = Dimensions.get("window");

export const COLORS = {
  amber: "#FFB000",
  amberDark: "#B45F06",
  lightGoldenrod: "#FFFDF2",
  surface: "#FFFFFF",
  background: "#F9FAFB",
  textDark: "#1E293B",
  textMuted: "#64748B",
};

export const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  headerAction: {
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 12,
  },
  imageContainer: {
    width: width,
    height: width * 0.9,
    backgroundColor: COLORS.background,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  contentCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -40,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 120, // Để không bị che bởi nút bấm
  },
  categoryTag: {
    backgroundColor: COLORS.lightGoldenrod,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  categoryText: {
    color: COLORS.amberDark,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  productName: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textDark,
    flex: 1,
    marginRight: 16,
  },
  priceContainer: {
    marginBottom: 24,
  },
  currentPrice: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.amberDark,
  },
  stockBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  stockText: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginLeft: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.textDark,
    marginTop: 24,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.textMuted,
    textAlign: "justify",
  },
  bottomAction: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 24,
    paddingVertical: 20,
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  cartButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  buyButton: {
    flex: 1,
    backgroundColor: COLORS.amber,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.amberDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buyButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: "800",
  },
});
