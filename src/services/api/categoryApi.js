import apiClient, { unwrapData } from './apiClient.js';

export const categoryApi = {
  async list() {
    const res = await apiClient.get('/categories');
    return unwrapData(res);
  },

  async getById(id) {
    const res = await apiClient.get(`/categories/${id}`);
    return unwrapData(res);
  },

  async getBySlug(slug) {
    const res = await apiClient.get(`/categories/slug/${slug}`);
    return unwrapData(res);
  },

  async create(payload) {
    const res = await apiClient.post('/categories', payload);
    return unwrapData(res);
  },

  async update(id, payload) {
    const res = await apiClient.put(`/categories/${id}`, payload);
    return unwrapData(res);
  },

  async remove(id, reassignToId = null) {
    const params = reassignToId != null ? { reassignToId } : undefined;
    const res = await apiClient.delete(`/categories/${id}`, { params });
    return unwrapData(res);
  },
};

export default categoryApi;
