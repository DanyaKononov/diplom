<template>
  <v-container class="px-8">
    <div class="admin-container">
      <v-row>
        <v-col cols="12">
          <h1 class="text-h3 mb-6">Панель председателя</h1>
        </v-col>
      </v-row>

      <v-tabs v-model="activeTab" color="primary" grow>
        <v-tab value="announcements">Объявления</v-tab>
        <v-tab value="requests">Заявки</v-tab>
        <v-tab value="readings">Показания</v-tab>
        <v-tab value="calls">Журнал звонков</v-tab>
      </v-tabs>

      <v-window v-model="activeTab" class="mt-6">
        <!-- Вкладка Объявления -->
        <v-window-item value="announcements">
          <v-card flat>
            <v-card-title class="d-flex justify-space-between align-center">
              <span>Управление объявлениями</span>
              <v-btn
                class="add-announcement-btn"
                prepend-icon="mdi-plus"
                size="large"
                @click="openAnnouncementDialog()"
              >
                Добавить объявление
              </v-btn>
            </v-card-title>
            <v-card-text>
              <v-progress-linear v-if="announcementsStore.loading" indeterminate></v-progress-linear>
              <v-alert v-if="announcementsStore.error" type="error" dismissible @click:close="announcementsStore.error = null">
                {{ announcementsStore.error }}
              </v-alert>
              <v-table class="announcements-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Заголовок</th>
                    <th>Дата</th>
                    <th>Действия</th>
                   </tr>
                </thead>
                <tbody>
                  <tr v-for="item in announcementsStore.announcements" :key="item.id">
                     <td>{{ item.id }}</td>
                     <td>{{ item.title }}</td>
                     <td>{{ formatDate(item.created_at) }}</td>
                     <td>
                      <div class="d-flex ga-2">
                        <v-btn
                          icon
                          small
                          color="primary"
                          @click="openAnnouncementDialog(item)"
                          title="Редактировать"
                        >
                          <v-icon>mdi-pencil</v-icon>
                        </v-btn>
                        <v-btn
                          icon
                          small
                          color="error"
                          @click="deleteAnnouncement(item.id)"
                          title="Удалить"
                        >
                          <v-icon>mdi-delete</v-icon>
                        </v-btn>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
        </v-window-item>

        <!-- Вкладка Заявки -->
        <v-window-item value="requests">
          <v-card flat>
            <v-card-title>Все заявки</v-card-title>
            <v-card-text>
              <v-row>
                <v-col cols="12" sm="4">
                  <v-select
                    v-model="requestFilter.status"
                    :items="statusOptions"
                    item-title="text"
                    item-value="value"
                    label="Статус"
                    clearable
                    outlined
                    dense
                  ></v-select>
                </v-col>
                <v-col cols="12" sm="4">
                  <v-text-field
                    v-model="requestFilter.user_apartment"
                    label="Квартира"
                    clearable
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="4">
                  <v-select
                    v-model="requestFilter.category"
                    :items="requestCategories"
                    item-title="text"
                    item-value="value"
                    label="Категория"
                    clearable
                    outlined
                    dense
                  ></v-select>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12" sm="6">
                  <v-menu
                    v-model="dateMenu"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                  >
                    <template v-slot:activator="{ on, attrs }">
                      <v-text-field
                        v-model="dateRangeText"
                        label="Диапазон дат"
                        prepend-icon="mdi-calendar"
                        readonly
                        v-bind="attrs"
                        v-on="on"
                        clearable
                        @click:clear="clearDateFilter"
                        outlined
                        dense
                      ></v-text-field>
                    </template>
                    <v-date-picker
                      v-model="dateRange"
                      range
                      locale="ru-ru"
                      @input="dateMenu = false"
                    ></v-date-picker>
                  </v-menu>
                </v-col>
              </v-row>

              <v-progress-linear v-if="requestsStore.loading" indeterminate></v-progress-linear>
              <v-alert v-if="requestsStore.error" type="error">{{ requestsStore.error }}</v-alert>

              <v-table class="requests-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Дата</th>
                    <th>Квартира</th>
                    <th>Житель</th>
                    <th>Категория</th>
                    <th>Описание</th>
                    <th>Статус</th>
                    <th>Действия</th>
                   </tr>
                </thead>
                <tbody>
                  <tr v-for="item in filteredRequests" :key="item.id">
                     <td>{{ item.id }}</td>
                     <td>{{ formatDate(item.created_at) }}</td>
                     <td>{{ item.user_details?.apartment || '—' }}</td>
                     <td>{{ item.user_details?.first_name }} {{ item.user_details?.last_name }}</td>
                     <td>{{ getCategoryText(item.category) || '—' }}</td>
                     <td>{{ item.title }}<br><small>{{ item.description }}</small></td>
                     <td>
                      <v-chip :color="getStatusColor(item.status)" small>{{ getStatusText(item.status) }}</v-chip>
                    </td>
                    <td>
                      <v-menu offset-y>
                        <template v-slot:activator="{ props }">
                          <v-btn icon v-bind="props">
                            <v-icon>mdi-dots-vertical</v-icon>
                          </v-btn>
                        </template>
                        <v-list>
                          <v-list-item @click="updateRequestStatus(item.id, 'in_progress')">
                            <v-list-item-title>Взять в работу</v-list-item-title>
                          </v-list-item>
                          <v-list-item @click="updateRequestStatus(item.id, 'completed')">
                            <v-list-item-title>Выполнена</v-list-item-title>
                          </v-list-item>
                          <v-list-item @click="updateRequestStatus(item.id, 'cancelled')">
                            <v-list-item-title>Отменить</v-list-item-title>
                          </v-list-item>
                        </v-list>
                      </v-menu>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
        </v-window-item>

        <!-- Вкладка Показания -->
        <v-window-item value="readings">
          <v-card flat>
            <v-card-title class="d-flex justify-space-between align-center">
              <span>Все показания счётчиков</span>
              <v-btn class="btn-custom" @click="exportToCSV">
                <v-icon left>mdi-download</v-icon>
                Экспорт в CSV
              </v-btn>
            </v-card-title>
            <v-card-text>
              <v-row>
                <v-col cols="12" sm="4">
                  <v-select
                    v-model="readingFilter.meter_type"
                    :items="meterTypes"
                    item-title="text"
                    item-value="value"
                    label="Тип счётчика"
                    clearable
                    outlined
                    dense
                  ></v-select>
                </v-col>
                <v-col cols="12" sm="4">
                  <v-text-field
                    v-model="readingFilter.user_apartment"
                    label="Квартира"
                    clearable
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="4">
                  <v-menu
                    v-model="dateMenu"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                  >
                    <template v-slot:activator="{ on, attrs }">
                      <v-text-field
                        v-model="dateRangeText"
                        label="Диапазон дат"
                        prepend-icon="mdi-calendar"
                        readonly
                        v-bind="attrs"
                        v-on="on"
                        clearable
                        @click:clear="clearDateFilter"
                      ></v-text-field>
                    </template>
                    <v-date-picker
                      v-model="dateRange"
                      range
                      locale="ru-ru"
                      @input="dateMenu = false"
                    ></v-date-picker>
                  </v-menu>
                </v-col>
              </v-row>

              <v-progress-linear v-if="readingsStore.loading" indeterminate></v-progress-linear>
              <v-alert v-if="readingsStore.error" type="error">{{ readingsStore.error }}</v-alert>

              <v-table class="readings-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Дата</th>
                    <th>Квартира</th>
                    <th>Житель</th>
                    <th>Тип</th>
                    <th>Показание</th>
                    <th>Статус</th>
                   </tr>
                </thead>
                <tbody>
                  <tr v-for="item in filteredReadings" :key="item.id">
                    <td>{{ item.id }}</td>
                    <td>{{ formatDate(item.date) }}</td>
                    <td>{{ item.user_details?.apartment || '—' }}</td>
                    <td>{{ item.user_details?.first_name }} {{ item.user_details?.last_name }} ({{ item.user_details?.username }})</td>
                    <td>{{ getMeterTypeText(item.meter_type) }}</td>
                    <td>{{ item.value }}</td>
                    <td>
                      <v-chip :color="item.is_confirmed ? 'success' : 'warning'" small>
                        {{ item.is_confirmed ? 'Подтверждено' : 'Новое' }}
                      </v-chip>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
        </v-window-item>

        <!-- Вкладка Журнал звонков (заглушка) -->
        <v-window-item value="calls">
          <v-card flat>
            <v-card-title>История звонков</v-card-title>
            <v-card-text>
              <p>Раздел в разработке</p>
            </v-card-text>
          </v-card>
        </v-window-item>
      </v-window>

      <!-- Диалог для создания/редактирования объявления -->
      <v-dialog v-model="dialogAnnouncement" max-width="500">
        <v-card>
          <v-card-title>{{ dialogTitle }}</v-card-title>
          <v-card-text>
            <v-form ref="announcementForm" v-model="announcementValid">
              <v-text-field
                v-model="currentAnnouncement.title"
                :rules="[rules.required]"
                label="Заголовок"
                required
                outlined
              ></v-text-field>
              <v-textarea
                v-model="currentAnnouncement.content"
                :rules="[rules.required]"
                label="Содержание"
                required
                outlined
              ></v-textarea>
            </v-form>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="grey" text @click="dialogAnnouncement = false">Отмена</v-btn>
            <v-btn color="primary" class="btn-custom" @click="saveAnnouncement" :loading="announcementsStore.loading">Сохранить</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useAnnouncementsStore } from '@/stores/announcements'
import { useMeterReadingsStore } from '@/stores/meterReadings'
import { useRequestsStore } from '@/stores/requests'

const announcementsStore = useAnnouncementsStore()
const readingsStore = useMeterReadingsStore()
const requestsStore = useRequestsStore()

const activeTab = ref('announcements')

// ========== Объявления ==========
const dialogAnnouncement = ref(false)
const announcementValid = ref(false)
const announcementForm = ref(null)
const currentAnnouncement = ref({
  id: null,
  title: '',
  content: '',
})
const dialogTitle = computed(() => currentAnnouncement.value.id ? 'Редактировать объявление' : 'Новое объявление')
const rules = {
  required: v => !!v || 'Обязательное поле',
}

function openAnnouncementDialog(item = null) {
  if (item) {
    currentAnnouncement.value = { ...item }
  } else {
    currentAnnouncement.value = { id: null, title: '', content: '' }
  }
  dialogAnnouncement.value = true
  nextTick(() => {
    announcementForm.value?.resetValidation()
  })
}

async function saveAnnouncement() {
  const { valid } = await announcementForm.value.validate()
  if (!valid) return

  try {
    if (currentAnnouncement.value.id) {
      await announcementsStore.updateAnnouncement(currentAnnouncement.value.id, {
        title: currentAnnouncement.value.title,
        content: currentAnnouncement.value.content,
      })
      alert('Объявление обновлено')
    } else {
      await announcementsStore.createAnnouncement({
        title: currentAnnouncement.value.title,
        content: currentAnnouncement.value.content,
      })
      alert('Объявление создано')
    }
    dialogAnnouncement.value = false
  } catch (err) {
    console.error('Ошибка при сохранении:', err)
    if (err.response) {
      const data = err.response.data
      let errorMsg = ''
      if (typeof data === 'string') errorMsg = data
      else if (data.detail) errorMsg = data.detail
      else errorMsg = JSON.stringify(data)
      alert(`Ошибка ${err.response.status}: ${errorMsg}`)
    } else if (err.request) {
      alert('Сервер не отвечает. Проверьте подключение.')
    } else {
      alert('Ошибка: ' + err.message)
    }
  }
}

async function deleteAnnouncement(id) {
  if (confirm('Удалить объявление?')) {
    try {
      await announcementsStore.deleteAnnouncement(id)
      alert('Объявление удалено')
    } catch (err) {
      alert('Ошибка удаления')
    }
  }
}

// ========== Заявки ==========
const requestFilter = ref({
  status: null,
  user_apartment: null,
  category: null,
})
const dateRange = ref([])
const dateMenu = ref(false)

const statusOptions = [
  { text: 'Новая', value: 'new' },
  { text: 'В работе', value: 'in_progress' },
  { text: 'Выполнена', value: 'completed' },
  { text: 'Отменена', value: 'cancelled' },
]

const requestCategories = [
  { text: 'Сантехника', value: 'plumbing' },
  { text: 'Электрика', value: 'electrical' },
  { text: 'Уборка', value: 'cleaning' },
  { text: 'Ремонт', value: 'repair' },
  { text: 'Другое', value: 'other' },
]

const filteredRequests = computed(() => {
  let filtered = requestsStore.requests

  if (requestFilter.value.status) {
    filtered = filtered.filter(r => r.status === requestFilter.value.status)
  }
  if (requestFilter.value.user_apartment) {
    filtered = filtered.filter(r => r.user_details?.apartment?.includes(requestFilter.value.user_apartment))
  }
  if (requestFilter.value.category) {
    filtered = filtered.filter(r => r.category === requestFilter.value.category)
  }
  if (dateRange.value.length === 2) {
    const [start, end] = dateRange.value.map(d => new Date(d).setHours(0,0,0,0))
    filtered = filtered.filter(r => {
      const rd = new Date(r.created_at).setHours(0,0,0,0)
      return rd >= start && rd <= end
    })
  }
  return filtered
})

const dateRangeText = computed(() => {
  if (dateRange.value.length === 2) {
    return dateRange.value.join(' ~ ')
  }
  return ''
})

function clearDateFilter() {
  dateRange.value = []
}

function getCategoryText(value) {
  const cat = requestCategories.find(c => c.value === value)
  return cat ? cat.text : value
}

async function updateRequestStatus(id, status) {
  try {
    await requestsStore.updateRequestStatus(id, status)
  } catch (err) {
    alert('Ошибка изменения статуса')
  }
}

// ========== Показания ==========
const readingFilter = ref({
  meter_type: null,
  user_apartment: null,
})

const meterTypes = [
  { text: 'Горячая вода', value: 'hot' },
  { text: 'Холодная вода', value: 'cold' },
  { text: 'Электричество', value: 'electricity' },
]

const filteredReadings = computed(() => {
  let filtered = readingsStore.readings

  if (readingFilter.value.meter_type) {
    filtered = filtered.filter(r => r.meter_type === readingFilter.value.meter_type)
  }
  if (readingFilter.value.user_apartment) {
    filtered = filtered.filter(r => r.user_details?.apartment?.includes(readingFilter.value.user_apartment))
  }
  if (dateRange.value.length === 2) {
    const [start, end] = dateRange.value.map(d => new Date(d).setHours(0,0,0,0))
    filtered = filtered.filter(r => {
      const rd = new Date(r.date).setHours(0,0,0,0)
      return rd >= start && rd <= end
    })
  }
  return filtered
})

function getMeterTypeText(type) {
  const map = { hot: 'ГВС', cold: 'ХВС', electricity: 'Электричество' }
  return map[type] || type
}

function exportToCSV() {
  const headers = ['ID', 'Дата', 'Квартира', 'Житель', 'Тип', 'Показание', 'Статус']
  const rows = filteredReadings.value.map(r => [
    r.id,
    formatDate(r.date),
    r.user_details?.apartment || '',
    `${r.user_details?.first_name || ''} ${r.user_details?.last_name || ''} (${r.user_details?.username || ''})`.trim(),
    getMeterTypeText(r.meter_type),
    r.value,
    r.is_confirmed ? 'Подтверждено' : 'Новое'
  ])

  const csvContent = [headers.join(','), ...rows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `readings_${new Date().toISOString().slice(0,10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// ========== Общее ==========
function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('ru-RU')
}

function getStatusColor(status) {
  const map = { new: 'error', in_progress: 'warning', completed: 'success', cancelled: 'grey' }
  return map[status] || 'grey'
}
function getStatusText(status) {
  const map = { new: 'Новая', in_progress: 'В работе', completed: 'Выполнена', cancelled: 'Отменена' }
  return map[status] || status
}

onMounted(() => {
  announcementsStore.fetchAnnouncements()
  readingsStore.fetchReadings()
  requestsStore.fetchRequests()
})
</script>

<style scoped>
.admin-container {
  padding: 20px 0;
}

.add-announcement-btn {
  background-color: white !important;
  color: #333333 !important;
  transition: all 0.3s ease;
  border-radius: 8px;
  padding: 0 16px;
  box-shadow: none !important;
  border: 2px solid transparent !important;
  font-weight: 500;
}
.add-announcement-btn:hover {
  background-color: #CBB799 !important;
  color: white !important;
  border: 2px solid black !important;
}

.announcements-table tbody tr td,
.readings-table tbody tr td,
.requests-table tbody tr td {
  padding-top: 16px !important;
  padding-bottom: 16px !important;
}
</style>