import apiClient from './client';

export const authApi = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  register: (userData) => apiClient.post('/auth/register', userData),
  verifyEmailOTP: (tempToken, code) => apiClient.post('/auth/email-otp/verify', { tempToken, code }),
  resendEmailOTP: (tempToken) => apiClient.post('/auth/email-otp/resend', { tempToken }),
  getMe: () => apiClient.get('/auth/me'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  changePassword: (data) => apiClient.put('/auth/password', data),
  logout: () => apiClient.post('/auth/logout'),
};

export default authApi;
