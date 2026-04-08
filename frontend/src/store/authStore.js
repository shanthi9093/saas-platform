import { create } from 'zustand'
import { authApi } from '../api/client'

const useAuthStore = create((set, get) => ({
  user: (() => { try { return JSON.parse(localStorage.getItem('user')) } catch { return null } })(),
  token: localStorage.getItem('token'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data } = await authApi.login({ email, password })
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('user', JSON.stringify(data.user))
      set({ user: data.user, token: data.access_token, loading: false })
      return data.user
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed'
      set({ error: msg, loading: false })
      throw new Error(msg)
    }
  },

  register: async (payload) => {
    set({ loading: true, error: null })
    try {
      const { data } = await authApi.register(payload)
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('user', JSON.stringify(data.user))
      set({ user: data.user, token: data.access_token, loading: false })
      return data.user
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed'
      set({ error: msg, loading: false })
      throw new Error(msg)
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ user: null, token: null })
  },

  refreshUser: async () => {
    try {
      const { data } = await authApi.me()
      localStorage.setItem('user', JSON.stringify(data))
      set({ user: data })
    } catch { get().logout() }
  },

  isAdmin: () => get().user?.role === 'admin',
  isCreator: () => get().user?.role === 'creator',
  isSubscriber: () => get().user?.role === 'subscriber',
}))

export default useAuthStore
