import apiClient, { unwrapData } from './apiClient.js';

export const addressApi = {
  async list() {
    const res = await apiClient.get('/addresses');
    return unwrapData(res);
  },

  async create(payload) {
    const res = await apiClient.post('/addresses', payload);
    return unwrapData(res);
  },

  async update(id, payload) {
    const res = await apiClient.put(`/addresses/${id}`, payload);
    return unwrapData(res);
  },

  async remove(id) {
    const res = await apiClient.delete(`/addresses/${id}`);
    return unwrapData(res);
  },

  async setDefault(id) {
    const res = await apiClient.put(`/addresses/${id}/default`);
    return unwrapData(res);
  },
};

export default addressApi;
