// Trong file products.api.ts
import axios from "axios";

const BASE_URL = "http://192.168.88.127:8080/api";

export const productApi = {
  // 1. Lấy danh sách sản phẩm (Search + Lọc)
  getProducts: async (search?: string, categoryId?: number | string) => {
    const response = await axios.get(`${BASE_URL}/products`, {
      // Bỏ /auth
      params: {
        search: search || "",
        categoryId: categoryId || "",
      },
    });
    // QUAN TRỌNG: Trả về .content vì Backend dùng phân trang
    return response.data.content || [];
  },

  // 2. Lấy Best Sellers
  getBestSellers: async () => {
    const response = await axios.get(`${BASE_URL}/products/best-sellers`);
    return response.data; // Hàm này trả về List nên không cần .content
  },

  // 3. Lấy Deals
  getHotDeals: async () => {
    const response = await axios.get(`${BASE_URL}/products/deals`);
    return response.data;
  },
};
