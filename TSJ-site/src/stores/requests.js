import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAuthStore } from './auth'
import axios from 'axios'

export const useRequestsStore = defineStore('requests', () => {
  const authStore = useAuthStore()
  const requests = ref([])
  const loading = ref(false)
  const error = ref(null)

  const getApi = () => {
    const api = axios.create({
      baseURL: 'http://localhost:8000/api',
    })
    if (authStore.accessToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${authStore.accessToken}`
    }
    return api
  }

  async function fetchRequests() {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().get('/requests/')
      requests.value = response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка загрузки заявок'
      console.error('Fetch requests error:', err)
    } finally {
      loading.value = false
    }
  }

  async function createRequest(data) {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().post('/requests/', data)
      requests.value.unshift(response.data)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка создания заявки'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateRequest(id, data) {
    loading.value = true
    error.value = null
    try {
      const response = await getApi().patch(`/requests/${id}/`, data)
      const index = requests.value.findIndex(r => r.id === id)
      if (index !== -1) requests.value[index] = response.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка обновления заявки'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function deleteRequest(id) {
    loading.value = true
    error.value = null
    try {
      await getApi().delete(`/requests/${id}/`)
      requests.value = requests.value.filter(r => r.id !== id)
    } catch (err) {
      error.value = err.response?.data?.detail || 'Ошибка удаления заявки'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateRequestStatus(id, status) {
    try {
      const response = await getApi().patch(`/requests/${id}/`, { status })
      const index = requests.value.findIndex(r => r.id === id)
      if (index !== -1) requests.value[index] = response.data
      return response.data
    } catch (err) {
      console.error('Update request status error:', err)
      throw err
    }
  }

  return {
    requests,
    loading,
    error,
    fetchRequests,
    createRequest,
    updateRequest,
    deleteRequest,
    updateRequestStatus,
  }
})