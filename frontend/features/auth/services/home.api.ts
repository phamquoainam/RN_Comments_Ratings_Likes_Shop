import { api } from "../../../services/api"; //

export const homeApi = {
  // 1. Đổi getShipments thành getProducts
  getProducts: (params: { search?: string; categoryId?: string | number }) =>
    api.get("/products", { params }),

  // 2. Đổi getShipmentDetail thành getProductDetail
  getProductDetail: (id: string | number) => api.get(`/products/${id}`),

  // 3. Giữ nguyên hàm lấy danh mục
  getCategories: () => api.get("/categories"),

  getBestSellers: () => api.get("/products/best-sellers"),

  getHotDeals: () => api.get("/products/deals"),
};
