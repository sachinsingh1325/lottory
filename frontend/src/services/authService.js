import api from './api'

export const authService = {
  register: async (userData) => {
    return api.post('/auth/register', userData)
  },

  sendOTP: async (identifier) => {
    return api.post('/auth/send-otp', identifier)
  },

  verifyOTP: async (data) => {
    return api.post('/auth/verify-otp', data)
  },

  getCurrentUser: async () => {
    return api.get('/auth/me')
  },

  updateProfile: async (data) => {
    return api.put('/auth/profile', data)
  },

  refreshToken: async (refreshToken) => {
    return api.post('/auth/refresh', { refreshToken })
  },
}

