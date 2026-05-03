import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAuthStore } from './auth'
import axios from 'axios'

export const useMeterReadingsStore = defineStore('meterReadings', () => {
  const authStore = useAuthStore()
  const readings = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Функция для получения настроенного axios с токеном
  const getApi = () => {
    const api = axios.create({
      baseURL: 'http://localhost:8000/api',
    })
    if (authStore.accessToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${authStore.accessToken}`
    }
    return api
  }

  // Получить все показания (для админа) или свои (для жителя)
  async function fetchReadings() {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().get('/meter-readings/')
      readings.value = response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка загрузки показаний'
      console.error('Fetch readings error:', err)
    } finally {
      loading.value = false
    }
  }

  // Отправить показание
  async function createReading(data) {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().post('/meter-readings/', data)
      readings.value.unshift(response.data) // добавляем свежее показание в начало списка
      return response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка отправки показаний'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Подтвердить показание (для админа) – опционально
  async function confirmReading(id) {
    try {
      await getApi().patch(`/meter-readings/${id}/`, { is_confirmed: true })
      const index = readings.value.findIndex(r => r.id === id)
      if (index !== -1) readings.value[index].is_confirmed = true
    } catch (err) {
      console.error('Confirm reading error:', err)
      throw err
    }
  }

  return {
    readings,
    loading,
    error,
    fetchReadings,
    createReading,
    confirmReading,
  }
})