import api from './api';

export const returnService = {
  async submitReturnRequest(rentalId, { reportedMileage, customerNotes, files = [] }) {
    const formData = new FormData();
    if (reportedMileage !== '' && reportedMileage !== null && reportedMileage !== undefined) {
      formData.append('reportedMileage', String(reportedMileage));
    }
    if (customerNotes) {
      formData.append('customerNotes', customerNotes);
    }
    files.forEach((file) => {
      formData.append('photos', file);
    });
    const res = await api.post(`/rentals/${rentalId}/return-request`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
  async listMy() {
    const res = await api.get('/returns/my');
    return res.data.data;
  },
  async listAll(status = '') {
    const params = status ? { status } : {};
    const res = await api.get('/admin/returns', { params });
    return res.data.data;
  },
  async markUnderInspection(id, notes) {
    const res = await api.patch(`/admin/returns/${id}/inspect`, { notes });
    return res.data.data;
  },
  async approve(id, payload) {
    const res = await api.post(`/admin/returns/${id}/approve`, payload);
    return res.data.data;
  },
  async reject(id, payload) {
    const res = await api.post(`/admin/returns/${id}/reject`, payload);
    return res.data.data;
  },
};
