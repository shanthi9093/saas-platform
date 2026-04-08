import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateMe: (data) => api.put('/auth/me', data),
}

// Content
export const contentApi = {
  list: (params) => api.get('/content', { params }),
  get: (id) => api.get(`/content/${id}`),
  getWithAccess: (id) => api.get(`/content/${id}/access`),
  create: (data) => api.post('/content', data),
  update: (id, data) => api.put(`/content/${id}`, data),
  delete: (id) => api.delete(`/content/${id}`),
  getComments: (id, params) => api.get(`/content/${id}/comments`, { params }),
  addComment: (id, data) => api.post(`/content/${id}/comments`, data),
}

// Subscriptions
export const subsApi = {
  createSession: (data) => api.post('/subscriptions/create-session', data),
  status: () => api.get('/subscriptions/status'),
  activateDemo: (id) => api.post(`/subscriptions/activate-demo/${id}`),
}

// Dashboard
export const dashboardApi = {
  creator: () => api.get('/dashboard/creator'),
  subscriber: () => api.get('/dashboard/user'),
}

// Admin
export const adminApi = {
  summary: () => api.get('/admin/analytics/summary'),
  revenue: (days) => api.get('/admin/analytics/revenue', { params: { days } }),
  userGrowth: (days) => api.get('/admin/analytics/users', { params: { days } }),
  subscriptionStats: () => api.get('/admin/analytics/subscriptions'),
  users: (params) => api.get('/admin/users', { params }),
  blockUser: (id) => api.patch(`/admin/users/${id}/block`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  content: (params) => api.get('/admin/content', { params }),
  flagContent: (id) => api.patch(`/admin/content/${id}/flag`),
  deleteContent: (id) => api.delete(`/admin/content/${id}`),
  subscriptions: (params) => api.get('/admin/subscriptions', { params }),
  seed: () => api.post('/admin/seed'),
}

export default api
