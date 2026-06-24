import api from './api.js';

export const authService = {
  updateProfile: (payload) => api.put('/auth/me', payload).then((r) => r.data.user),

  changePassword: (currentPassword, newPassword) =>
    api.put('/auth/change-password', { currentPassword, newPassword }).then((r) => r.data),

  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api
      .post('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.user);
  },
};
