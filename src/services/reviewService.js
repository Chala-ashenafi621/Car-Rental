import api from './api';

export const reviewService = {
  async listRecent(limit = 6) {
    const res = await api.get('/reviews', { params: { limit } });
    return res.data.data || [];
  },

  async listByVehicle(vehicleId) {
    const res = await api.get(`/reviews/vehicle/${vehicleId}`);
    return res.data.data || [];
  },

  async submitReview(payload) {
    const res = await api.post('/reviews', payload);
    return res.data.data;
  },
};
