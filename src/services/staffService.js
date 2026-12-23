import api from './api';

export const staffService = {
  async listCustomers() {
    const res = await api.get('/staff/customers');
    return res.data.data;
  },
};
