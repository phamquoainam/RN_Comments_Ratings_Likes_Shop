import { api } from "../../../services/api";

// KHÔNG CẦN định nghĩa BASE_URL hay getAuthConfig ở đây nữa
// Vì 'api' đã tự động lo baseURL và Token rồi

export const orderApi = {
  checkoutOrder: (data: any) => api.post("/orders/checkout", data),

  getMyOrders: () => api.get("/orders/my-orders"),

  getOrderDetail: (id: string | number) => api.get(`/orders/${id}`),

  cancelOrder: (id: string | number) => api.post(`/orders/${id}/cancel`),
};
