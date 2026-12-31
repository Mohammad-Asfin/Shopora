import apiClient, { unwrapData } from './apiClient.js';

export const wishlistApi = {
  async list() {
    const res = await apiClient.get('/wishlist');
    return unwrapData(res);
  },

  async add(productId) {
    const res = await apiClient.post(`/wishlist/${Number(productId)}`);
    return unwrapData(res);
  },

  async remove(productId) {
    const res = await apiClient.delete(`/wishlist/${Number(productId)}`);
    return unwrapData(res);
  },

  async check(productId) {
    const res = await apiClient.get(`/wishlist/check/${Number(productId)}`);
    return unwrapData(res);
  },
};

export default wishlistApi;
