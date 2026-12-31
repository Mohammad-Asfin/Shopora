import apiClient, { unwrapData } from './apiClient.js';

export const authApi = {
  async login(email, password) {
    const res = await apiClient.post('/auth/login', { email, password });
    return unwrapData(res);
  },

  async register({ name, fullName, email, password, phone }) {
    const res = await apiClient.post('/auth/register', {
      fullName: fullName || name,
      email,
      password,
      phone: phone || '',
    });
    return unwrapData(res);
  },

  async me() {
    const res = await apiClient.get('/auth/me');
    return unwrapData(res);
  },

  async updateProfile({ name, fullName, phone }) {
    const res = await apiClient.put('/auth/profile', {
      fullName: fullName || name,
      phone: phone || '',
    });
    return unwrapData(res);
  },

  async changePassword({ currentPassword, newPassword }) {
    const res = await apiClient.put('/auth/password', {
      currentPassword,
      newPassword,
    });
    return unwrapData(res);
  },
};

export default authApi;
