import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useCallsStore = defineStore('calls', () => {
  const calls = ref([])

  async function fetchCalls() {
    // TODO: API
    calls.value = [
      { id: 1, phone: '+79991234567', action: '1', result: 'request_created', time: '10:30' },
    ]
  }

  async function addCall(call) {
    const newCall = { ...call, id: Date.now() }
    calls.value.push(newCall)
  }

  return { calls, fetchCalls, addCall }
})