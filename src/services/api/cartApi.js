import apiClient, { unwrapData } from './apiClient.js';

export const cartApi = {
  async get(couponCode = null) {
    const params = couponCode ? { couponCode } : undefined;
    const res = await apiClient.get('/cart', { params });
    return unwrapData(res);
  },

  async addItem({ productId, quantity = 1, selectedColor, selectedStorage }) {
    const res = await apiClient.post('/cart/items', {
      productId: Number(productId),
      quantity,
      selectedColor: selectedColor || null,
      selectedStorage: selectedStorage || null,
    });
    return unwrapData(res);
  },

  async updateItem(itemId, quantity) {
    const res = await apiClient.put(`/cart/items/${itemId}`, { quantity });
    return unwrapData(res);
  },

  async removeItem(itemId) {
    const res = await apiClient.delete(`/cart/items/${itemId}`);
    return unwrapData(res);
  },

  async clear() {
    const res = await apiClient.delete('/cart');
    return unwrapData(res);
  },
};

export default cartApi;
