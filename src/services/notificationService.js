import api from './api';

export const notificationService = {
  async listMy(limit = 100) {
    const res = await api.get('/notifications/my', { params: { limit } });
    return res.data.data;
  },
  async markRead(notificationId) {
    const res = await api.patch(`/notifications/${notificationId}/read`);
    return res.data.data;
  },
  async listAll({ status = '', channel = '', limit = 150 } = {}) {
    const params = { limit };
    if (status) params.status = status;
    if (channel) params.channel = channel;
    const res = await api.get('/admin/notifications', { params });
    return res.data.data;
  },
  async retryEmail(notificationId) {
    const res = await api.post(`/admin/notifications/${notificationId}/retry`);
    return res.data.data;
  },
};
