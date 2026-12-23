import api from './api';

export const paymentService = {
  async createPayment(payload) {
    const res = await api.post('/payments', payload);
    return res.data.data;
  },
  async listMyPayments() {
    const res = await api.get('/payments/my');
    return res.data.data;
  },
  async listAllPayments(status) {
    const params = status ? { status } : {};
    const res = await api.get('/payments', { params });
    return res.data.data;
  },
  async updatePaymentStatus(paymentId, status) {
    const res = await api.patch(`/payments/${paymentId}/status`, { status });
    return res.data.data;
  },
};
