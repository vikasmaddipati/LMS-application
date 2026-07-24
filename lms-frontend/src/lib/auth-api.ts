import api from './api';

export interface LoginPayload { email: string; password: string; }
export interface RegisterPayload { email: string; password: string; firstName: string; lastName?: string; }
export interface AuthResponse { accessToken: string; refreshToken: string; userRole: string; }

export const authApi = {
  login: (data: LoginPayload) => api.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterPayload) => api.post<AuthResponse>('/auth/register', data),
  refreshToken: (refreshToken: string) => api.post<AuthResponse>('/auth/refresh', { refreshToken }),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: { email: string; otp: string; newPassword: string }) => api.post('/auth/reset-password', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/users/me'),
  updateProfile: (data: any) => api.put('/users/me', data),
  changePassword: (data: { oldPassword: string; newPassword: string }) => api.put('/users/me/password', data),
  getSessions: () => api.get('/users/me/sessions'),
  revokeSession: (sessionId: string) => api.delete(`/users/me/sessions/${sessionId}`),
  firebaseLogin: (data: { firebaseToken: string; provider: string; email?: string; phone?: string; uid: string }) => api.post<AuthResponse>('/auth/firebase-login', data),
};

