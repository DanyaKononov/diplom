import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAuthStore } from './auth'
import axios from 'axios'

export const useAnnouncementsStore = defineStore('announcements', () => {
  const authStore = useAuthStore()
  const announcements = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Функция для получения настроенного axios с актуальным токеном
  const getApi = () => {
    const api = axios.create({
      baseURL: 'http://localhost:8000/api',
    })
    if (authStore.accessToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${authStore.accessToken}`
    }
    return api
  }

  async function fetchAnnouncements() {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().get('/announcements/')
      announcements.value = response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка загрузки объявлений'
      console.error('Fetch announcements error:', err)
    } finally {
      loading.value = false
    }
  }

  async function createAnnouncement(data) {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().post('/announcements/', data)
      announcements.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка создания объявления'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateAnnouncement(id, data) {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().put(`/announcements/${id}/`, data)
      const index = announcements.value.findIndex(a => a.id === id)
      if (index !== -1) announcements.value[index] = response.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка обновления объявления'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function deleteAnnouncement(id) {
    loading.value = true
    error.value = null
    try {
      await getApi().delete(`/announcements/${id}/`)
      announcements.value = announcements.value.filter(a => a.id !== id)
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка удаления объявления'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    announcements,
    loading,
    error,
    fetchAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  }
})