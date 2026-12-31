import apiClient, { unwrapData } from './apiClient.js';

export const adminApi = {
  async getDashboard({ startDate, endDate } = {}) {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const res = await apiClient.get('/admin/dashboard', { params });
    return unwrapData(res);
  },

  async getOrders({ page = 0, size = 100 } = {}) {
    const res = await apiClient.get('/admin/orders', { params: { page, size } });
    return unwrapData(res);
  },

  async updateOrderStatus(orderId, status) {
    const res = await apiClient.put(`/admin/orders/${orderId}/status`, { status });
    return unwrapData(res);
  },

  async getLowStock() {
    const res = await apiClient.get('/admin/low-stock');
    return unwrapData(res);
  },

  async getUsers() {
    const res = await apiClient.get('/admin/users');
    return unwrapData(res);
  },

  async updateUserStatus(userId, active) {
    const res = await apiClient.put(`/admin/users/${userId}/status`, { active });
    return unwrapData(res);
  },

  async checkHealth() {
    const res = await apiClient.get('/health');
    return unwrapData(res);
  },
};

export default adminApi;
