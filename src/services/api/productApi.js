import apiClient, { unwrapData } from './apiClient.js';

export const productApi = {
  async list(params = {}) {
    const res = await apiClient.get('/products', { params });
    return unwrapData(res);
  },

  async getAll() {
    const res = await apiClient.get('/products/all');
    return unwrapData(res);
  },

  async getById(id) {
    const res = await apiClient.get(`/products/${id}`);
    return unwrapData(res);
  },

  async getBySlug(slug) {
    const res = await apiClient.get(`/products/slug/${slug}`);
    return unwrapData(res);
  },

  async search(keyword) {
    const res = await apiClient.get('/products/search', { params: { keyword } });
    return unwrapData(res);
  },

  async getDeals() {
    const res = await apiClient.get('/products/deals');
    return unwrapData(res);
  },

  async getFeatured() {
    const res = await apiClient.get('/products/featured');
    return unwrapData(res);
  },

  async getBrands() {
    const res = await apiClient.get('/products/brands');
    return unwrapData(res);
  },

  async createJson(payload) {
    const res = await apiClient.post('/products/json', payload);
    return unwrapData(res);
  },

  async updateJson(id, payload) {
    const res = await apiClient.put(`/products/${id}/json`, payload);
    return unwrapData(res);
  },

  async updateStock(id, payload) {
    const res = await apiClient.patch(`/products/${id}/stock`, payload);
    return unwrapData(res);
  },

  async remove(id) {
    const res = await apiClient.delete(`/products/${id}`);
    return unwrapData(res);
  },
};

export default productApi;
