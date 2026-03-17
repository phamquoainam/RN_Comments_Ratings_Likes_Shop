import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartItem {
  id: number | string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock?: number;
}

interface CartState {
  items: CartItem[];
  addToCart: (product: any, quantity?: number) => void;
  removeFromCart: (id: number | string) => void;
  increaseQuantity: (id: number | string) => void;
  decreaseQuantity: (id: number | string) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      // Thêm vào giỏ hàng
      addToCart: (product, quantity = 1) => {
        const { items } = get();
        const existingItem = items.find((item) => item.id === product.id);

        // Tính giá đã giảm (nếu có)
        const finalPrice = product.discountPercentage
          ? product.price * (1 - product.discountPercentage / 100)
          : product.price;

        if (existingItem) {
          // Nếu đã có, tăng số lượng
          set({
            items: items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item,
            ),
          });
        } else {
          // Nếu chưa có, thêm mới
          set({
            items: [
              ...items,
              {
                id: product.id,
                name: product.name,
                price: finalPrice,
                image: product.image,
                stock: product.stock,
                quantity,
              },
            ],
          });
        }
      },

      // Xóa khỏi giỏ
      removeFromCart: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },

      // Tăng số lượng
      increaseQuantity: (id) => {
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        });
      },

      // Giảm số lượng
      decreaseQuantity: (id) => {
        set({
          items: get().items.map((item) =>
            item.id === id && item.quantity > 1
              ? { ...item, quantity: item.quantity - 1 }
              : item,
          ),
        });
      },

      // Xóa toàn bộ giỏ (Dùng sau khi thanh toán thành công)
      clearCart: () => set({ items: [] }),

      // Tính tổng tiền
      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0,
        );
      },

      // Đếm tổng số lượng sản phẩm
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: "cart-storage", // Tên key lưu trong AsyncStorage
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
