import api from './api';

export const tenantApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get('/tenants', { params }),
  getById: (id: string) => api.get(`/tenants/${id}`),
  create: (data: any) => api.post('/tenants', data),
  update: (id: string, data: any) => api.put(`/tenants/${id}`, data),
  suspend: (id: string) => api.post(`/tenants/${id}/suspend`),
  activate: (id: string) => api.post(`/tenants/${id}/activate`),
  delete: (id: string) => api.delete(`/tenants/${id}`),
  getSystemStats: () => api.get('/tenants/stats'),
};
