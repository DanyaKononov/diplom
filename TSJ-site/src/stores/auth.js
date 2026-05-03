import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const API_URL = 'http://localhost:8000/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const accessToken = ref(localStorage.getItem('accessToken') || null)
  const refreshToken = ref(localStorage.getItem('refreshToken') || null)

  const isAuthenticated = computed(() => !!accessToken.value)

  // Создаём axios instance с базовым URL
  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // Добавляем токен к каждому запросу
  api.interceptors.request.use((config) => {
    if (accessToken.value) {
      config.headers.Authorization = `Bearer ${accessToken.value}`
    }
    return config
  })

  // Обрабатываем истекший токен
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true
        try {
          const response = await axios.post(`${API_URL}/token/refresh/`, {
            refresh: refreshToken.value,
          })
          accessToken.value = response.data.access
          localStorage.setItem('accessToken', response.data.access)
          originalRequest.headers.Authorization = `Bearer ${response.data.access}`
          return api(originalRequest)
        } catch (refreshError) {
          logout()
          return Promise.reject(refreshError)
        }
      }
      return Promise.reject(error)
    }
  )

  async function login(username, password) {
    try {
      const response = await axios.post(`${API_URL}/token/`, {
        username,
        password,
      })
      accessToken.value = response.data.access
      refreshToken.value = response.data.refresh
      localStorage.setItem('accessToken', response.data.access)
      localStorage.setItem('refreshToken', response.data.refresh)

      const userResponse = await api.get('/accounts/profile/')
      userResponse.data.role = userResponse.data.is_staff ? 'admin' : 'user'
      user.value = userResponse.data
      return true
    } catch (error) {
      console.error('Login failed', error)
      return false
    }
  }

  async function register(userData) {
    try {
      await axios.post(`${API_URL}/accounts/register/`, userData)
      return await login(userData.username, userData.password)
    } catch (error) {
      console.error('Registration failed', error.response?.data || error.message)
      return false
    }
  }

  function logout() {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  // Восстановление сессии при загрузке
  if (accessToken.value) {
    api.get('/accounts/profile/')
      .then(response => {
        response.data.role = response.data.is_staff ? 'admin' : 'user'
        user.value = response.data
      })
      .catch(() => {
        logout()
      })
  }

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    login,
    register,
    logout,
    api, // обязательно экспортируем
  }
})