import api from './api';

export const courseApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get('/courses', { params }),
  getById: (id: string) => api.get(`/courses/${id}`),
  create: (data: any) => api.post('/courses', data),
  update: (id: string, data: any) => api.put(`/courses/${id}`, data),
  publish: (id: string) => api.post(`/courses/${id}/publish`),
  delete: (id: string) => api.delete(`/courses/${id}`),
  enroll: (id: string) => api.post(`/courses/${id}/enroll`),
  getProgress: (id: string) => api.get(`/courses/${id}/progress`),
  updateProgress: (courseId: string, lessonId: string, data: any) =>
    api.put(`/courses/${courseId}/progress/${lessonId}`, data),
  getMyEnrollments: () => api.get('/courses/my-enrollments'),
};
