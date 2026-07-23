import api from './api';

export const examApi = {
  list: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/exams', { params }),
  getById: (id: string) => api.get(`/exams/${id}`),
  create: (data: any) => api.post('/exams', data),
  startAttempt: (id: string) => api.post(`/exams/${id}/start`),
  syncState: (attemptId: string, state: any) =>
    api.post(`/exams/attempts/${attemptId}/sync`, { state }),
  getState: (attemptId: string) =>
    api.get(`/exams/attempts/${attemptId}/state`),
  submit: (attemptId: string, answers: any) =>
    api.post(`/exams/attempts/${attemptId}/submit`, { answers }),
};
