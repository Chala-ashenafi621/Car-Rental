import api from './api';

export const adminService = {
  async getDashboardStats() {
    const res = await api.get('/admin/dashboard/stats');
    return res.data.data;
  },
  async listCustomers() {
    const res = await api.get('/admin/customers');
    return res.data.data;
  },
  async updateCustomer(customerId, payload) {
    const res = await api.put(`/admin/customers/${customerId}`, payload);
    return res.data.data;
  },
  async suspendCustomer(customerId, reason) {
    const res = await api.patch(`/admin/customers/${customerId}/suspend`, { reason });
    return res.data.data;
  },
  async reactivateCustomer(customerId) {
    const res = await api.patch(`/admin/customers/${customerId}/reactivate`);
    return res.data.data;
  },
  async updateUserStatus(userId, active) {
    const res = await api.patch(`/admin/users/${userId}/status`, { active });
    return res.data.data;
  },
  async listStaff() {
    const res = await api.get('/admin/staff');
    return res.data.data;
  },
  async createStaff(payload) {
    const res = await api.post('/admin/staff', payload);
    return res.data.data;
  },
  async getProfile() {
    const res = await api.get('/users/profile');
    return res.data.data;
  },
  async updateProfile(payload) {
    const res = await api.put('/users/profile', payload);
    return res.data.data;
  },
  async getSettings() {
    const res = await api.get('/admin/settings');
    return res.data.data;
  },
  async updateSettings(payload) {
    const res = await api.put('/admin/settings', payload);
    return res.data.data;
  },
  async getAuditLogs({ action = '', limit = 100, offset = 0 } = {}) {
    const params = { limit, offset };
    if (action) params.action = action;
    const res = await api.get('/admin/audit-logs', { params });
    return res.data.data;
  },
  async getSuspensions(status = '') {
    const params = status ? { status } : {};
    const res = await api.get('/admin/suspensions', { params });
    return res.data.data;
  },
  async getComplianceStatus() {
    const res = await api.get('/admin/compliance/status');
    return res.data.data;
  },
  async runComplianceCheck() {
    const res = await api.post('/admin/compliance/run-check');
    return res.data.data;
  },
};
