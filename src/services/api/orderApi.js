import apiClient, { unwrapData } from './apiClient.js';

export const orderApi = {
  async checkout(payload) {
    const res = await apiClient.post('/orders/checkout', payload);
    return unwrapData(res);
  },

  async listMyOrders(status = null) {
    const params = status ? { status } : undefined;
    const res = await apiClient.get('/orders/my-orders', { params });
    return unwrapData(res);
  },

  async getById(id) {
    const res = await apiClient.get(`/orders/${id}`);
    return unwrapData(res);
  },

  async track(orderNumber) {
    const res = await apiClient.get(`/orders/track/${encodeURIComponent(orderNumber)}`);
    return unwrapData(res);
  },

  async cancel(id) {
    const res = await apiClient.post(`/orders/${id}/cancel`);
    return unwrapData(res);
  },
};

export default orderApi;
