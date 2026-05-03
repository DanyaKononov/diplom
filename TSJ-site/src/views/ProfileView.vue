<template>
  <v-container class="px-8">
    <v-row>
      <v-col cols="12">
        <h1 class="text-h3 mb-4">Личный кабинет</h1>
        <p class="text-h5 mb-6">Добро пожаловать, {{ user?.first_name || user?.username || 'Житель' }}!</p>
      </v-col>
    </v-row>

    <v-row>
      <!-- Левая колонка -->
      <v-col cols="12" md="6" class="d-flex flex-column">
        <v-card class="rounded-xl mb-6" flat color="white" outlined>
          <v-card-title class="card-title d-flex justify-space-between align-center">
            <span>Мои данные</span>
            <v-btn v-if="!editing" class="btn-custom" @click="startEditing">
              <v-icon left>mdi-pencil</v-icon> Редактировать
            </v-btn>
            <div v-else>
              <v-btn class="btn-custom mr-2" @click="cancelEditing">Отмена</v-btn>
              <v-btn class="btn-custom" @click="saveProfile" :loading="saving">Сохранить</v-btn>
            </div>
          </v-card-title>
          <v-card-text>
            <div v-if="!editing" class="profile-info">
              <div class="info-row"><strong>Имя:</strong> {{ user?.first_name || '—' }}</div>
              <div class="info-row"><strong>Фамилия:</strong> {{ user?.last_name || '—' }}</div>
              <div class="info-row"><strong>Email:</strong> {{ user?.email || '—' }}</div>
              <div class="info-row"><strong>Телефон:</strong> {{ user?.phone || '—' }}</div>
              <div class="info-row"><strong>Квартира:</strong> {{ user?.apartment || '—' }}</div>
              <div class="info-row"><strong>Логин:</strong> {{ user?.username || '—' }}</div>
            </div>
            <div v-else>
              <v-form ref="profileForm" v-model="profileValid">
                <v-text-field v-model="editedProfile.email" :rules="[rules.email]" label="Email" required outlined hide-details="auto" class="mb-4" />
                <v-text-field v-model="editedProfile.phone" :rules="[rules.phone]" label="Телефон" required outlined hide-details="auto" class="mb-4" />
              </v-form>
              <div class="profile-info mt-4">
                <div class="info-row"><strong>Имя:</strong> {{ user?.first_name || '—' }}</div>
                <div class="info-row"><strong>Фамилия:</strong> {{ user?.last_name || '—' }}</div>
                <div class="info-row"><strong>Квартира:</strong> {{ user?.apartment || '—' }}</div>
                <div class="info-row"><strong>Логин:</strong> {{ user?.username || '—' }}</div>
              </div>
            </div>
            <v-alert v-if="profileError" type="error" class="mt-4">{{ profileError }}</v-alert>
            <v-alert v-if="profileSuccess" type="success" class="mt-4">Данные обновлены</v-alert>
          </v-card-text>
        </v-card>

        <v-card class="rounded-xl mb-6" flat color="white" outlined>
          <v-card-title class="card-title">Сменить пароль</v-card-title>
          <v-card-text>
            <v-form ref="passwordForm" v-model="passwordValid" @submit.prevent="changePassword">
              <v-text-field v-model="passwordData.current" :rules="[rules.required]" label="Текущий пароль" :type="showCurrent ? 'text' : 'password'" :append-inner-icon="passwordData.current ? (showCurrent ? 'mdi-eye-off' : 'mdi-eye') : ''" @click:append-inner="showCurrent = !showCurrent" :class="{ 'no-select': showCurrent }" outlined hide-details="auto" autocomplete="off" class="mb-4" />
              <v-text-field v-model="passwordData.new" :rules="[rules.required, rules.minLength(6)]" label="Новый пароль" :type="showNew ? 'text' : 'password'" :append-inner-icon="passwordData.new ? (showNew ? 'mdi-eye-off' : 'mdi-eye') : ''" @click:append-inner="showNew = !showNew" :class="{ 'no-select': showNew }" outlined hide-details="auto" autocomplete="new-password" class="mb-4" />
              <v-text-field v-model="passwordData.confirm" :rules="[rules.required, rules.matchPassword]" label="Подтверждение пароля" :type="showConfirm ? 'text' : 'password'" :append-inner-icon="passwordData.confirm ? (showConfirm ? 'mdi-eye-off' : 'mdi-eye') : ''" @click:append-inner="showConfirm = !showConfirm" :class="{ 'no-select': showConfirm }" outlined hide-details="auto" autocomplete="new-password" class="mb-4" />
              <v-btn type="submit" class="btn-custom" :loading="passwordLoading">Изменить пароль</v-btn>
            </v-form>
            <v-alert v-if="passwordError" type="error" class="mt-4">{{ passwordError }}</v-alert>
            <v-alert v-if="passwordSuccess" type="success" class="mt-4">Пароль изменён</v-alert>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Правая колонка -->
      <v-col cols="12" md="6" class="d-flex flex-column">
        <v-card class="rounded-xl mb-6" flat color="white" outlined>
          <v-card-title class="card-title">Передать показания</v-card-title>
          <v-card-text>
            <v-form ref="readingForm" v-model="readingValid" @submit.prevent="submitReading">
              <v-select v-model="newReading.meter_type" :items="meterTypes" item-title="text" item-value="value" :rules="[rules.required]" label="Тип счётчика" required outlined hide-details="auto" class="mb-4" />
              <v-text-field v-model="newReading.value" :rules="[rules.required, rules.number]" label="Показание" type="number" step="0.01" required outlined hide-details="auto" class="mb-4" />
              <v-btn type="submit" class="btn-custom" :loading="readingsStore.loading" :disabled="!readingValid || readingsStore.loading">Отправить</v-btn>
            </v-form>
            <v-alert v-if="readingSuccess" type="success" class="mt-4">Показания отправлены</v-alert>
            <v-alert v-if="readingsStore.error" type="error" class="mt-4">{{ readingsStore.error }}</v-alert>
          </v-card-text>
        </v-card>

        <v-card class="rounded-xl mb-6" flat color="white" outlined>
          <v-card-title class="card-title">Мои показания</v-card-title>
          <v-card-text>
            <div class="readings-scroll">
              <v-progress-circular v-if="readingsStore.loading && !myReadings.length" indeterminate />
              <v-list v-else-if="myReadings.length" dense>
                <v-list-item v-for="reading in myReadings" :key="reading.id">
                  <v-list-item-content>
                    <v-list-item-title>{{ getMeterTypeText(reading.meter_type) }}: {{ reading.value }}</v-list-item-title>
                    <v-list-item-subtitle>
                      {{ formatDate(reading.date) }}
                      <v-chip v-if="reading.is_confirmed" color="success" x-small>Подтверждено</v-chip>
                      <v-chip v-else color="warning" x-small>Ожидает</v-chip>
                    </v-list-item-subtitle>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
              <p v-else>У вас пока нет переданных показаний</p>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Заявки -->
    <v-row class="mt-6">
      <v-col cols="12">
        <v-card class="rounded-xl" flat color="white" outlined>
          <v-card-title class="card-title d-flex justify-space-between align-center">
            <span>Мои заявки</span>
            <v-btn class="btn-custom" @click="openNewRequestDialog">
              <v-icon left>mdi-plus</v-icon> Новая заявка
            </v-btn>
          </v-card-title>
          <v-card-text class="px-6 pb-6">
            <v-progress-circular v-if="requestsStore.loading && !myRequests.length" indeterminate />
            <div v-else-if="myRequests.length">
              <div v-for="req in myRequests" :key="req.id" class="request-item mb-3 pb-2 border-bottom">
                <div class="d-flex align-center">
                  <div class="request-info flex-grow-1">
                    <div class="d-flex align-center flex-wrap">
                      <div class="text-h6 font-weight-medium mr-4">{{ req.title }}</div>
                      <div class="text-caption text-grey-darken-1">
                        Статус: <v-chip :color="getStatusColor(req.status)" size="x-small">{{ getStatusText(req.status) }}</v-chip>
                        – {{ formatDate(req.created_at) }}
                      </div>
                    </div>
                    <div class="text-body-2 text-grey-darken-1 mt-1">{{ req.description }}</div>
                  </div>
                  <div class="request-actions ml-4">
                    <v-btn icon size="small" color="primary" @click="editRequest(req)" title="Редактировать"><v-icon>mdi-pencil</v-icon></v-btn>
                    <v-btn icon size="small" color="error" @click="deleteRequest(req.id)" title="Удалить"><v-icon>mdi-delete</v-icon></v-btn>
                  </div>
                </div>
              </div>
            </div>
            <p v-else>У вас пока нет заявок</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Диалоги -->
    <v-dialog v-model="newRequestDialog" max-width="500">
      <v-card>
        <v-card-title>Новая заявка</v-card-title>
        <v-card-text>
          <v-form ref="requestForm" v-model="requestValid" @submit.prevent="submitRequest">
            <v-select v-model="newRequest.category" :items="requestCategories" item-title="text" item-value="value" :rules="[rules.required]" label="Категория" required outlined hide-details="auto" class="mb-4" />
            <v-text-field v-model="newRequest.title" :rules="[rules.required]" label="Краткое описание" required outlined hide-details="auto" class="mb-4" />
            <v-textarea v-model="newRequest.description" :rules="[rules.required]" label="Подробное описание" required outlined class="mb-4" />
            <v-btn type="submit" class="btn-custom" :loading="requestsStore.loading" block>Отправить заявку</v-btn>
          </v-form>
          <v-alert v-if="requestError" type="error" class="mt-4">{{ requestError }}</v-alert>
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn color="grey" text @click="closeRequestDialog">Закрыть</v-btn></v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="editRequestDialog" max-width="500">
      <v-card>
        <v-card-title>Редактировать заявку</v-card-title>
        <v-card-text>
          <v-form ref="editRequestForm" v-model="editRequestValid" @submit.prevent="updateRequest">
            <v-select v-model="editingRequest.category" :items="requestCategories" item-title="text" item-value="value" :rules="[rules.required]" label="Категория" required outlined hide-details="auto" class="mb-4" />
            <v-text-field v-model="editingRequest.title" :rules="[rules.required]" label="Краткое описание" required outlined hide-details="auto" class="mb-4" />
            <v-textarea v-model="editingRequest.description" :rules="[rules.required]" label="Подробное описание" required outlined class="mb-4" />
            <v-btn type="submit" class="btn-custom" :loading="requestsStore.loading" block>Сохранить изменения</v-btn>
          </v-form>
          <v-alert v-if="editError" type="error" class="mt-4">{{ editError }}</v-alert>
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn color="grey" text @click="closeEditDialog">Отмена</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useMeterReadingsStore } from '@/stores/meterReadings'
import { useRequestsStore } from '@/stores/requests'
import axios from 'axios'

const authStore = useAuthStore()
const readingsStore = useMeterReadingsStore()
const requestsStore = useRequestsStore()
const user = computed(() => authStore.user)

const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

// Данные профиля
const editing = ref(false)
const saving = ref(false)
const profileValid = ref(false)
const profileError = ref('')
const profileSuccess = ref(false)
const profileForm = ref(null)
const editedProfile = reactive({ email: '', phone: '' })

onMounted(() => {
  if (user.value) {
    editedProfile.email = user.value.email || ''
    editedProfile.phone = user.value.phone || ''
  }
  readingsStore.fetchReadings()
  requestsStore.fetchRequests()
})

const rules = {
  required: v => !!v || 'Обязательное поле',
  minLength: len => v => !v || v.length >= len || `Минимум ${len} символов`,
  email: v => !v || /.+@.+\..+/.test(v) || 'Введите корректный email',
  phone: v => !v || /^\+?[0-9]{10,15}$/.test(v.replace(/\D/g, '')) || 'Введите корректный телефон (10-15 цифр)',
  matchPassword: v => v === passwordData.new || 'Пароли не совпадают',
  number: v => !isNaN(parseFloat(v)) && isFinite(v) || 'Введите число',
}

function startEditing() {
  editing.value = true
  editedProfile.email = user.value?.email || ''
  editedProfile.phone = user.value?.phone || ''
}
function cancelEditing() {
  editing.value = false
  profileError.value = ''
  profileSuccess.value = false
}
async function saveProfile() {
  const { valid } = await profileForm.value.validate()
  if (!valid) return
  saving.value = true
  profileError.value = ''
  profileSuccess.value = false
  const API_URL = 'http://localhost:8000/api'
  try {
    await axios.patch(`${API_URL}/accounts/profile/`, { email: editedProfile.email, phone: editedProfile.phone }, { headers: { Authorization: `Bearer ${authStore.accessToken}` } })
    const userResponse = await axios.get(`${API_URL}/accounts/profile/`, { headers: { Authorization: `Bearer ${authStore.accessToken}` } })
    userResponse.data.role = userResponse.data.is_staff ? 'admin' : 'user'
    authStore.user = userResponse.data
    profileSuccess.value = true
    editing.value = false
  } catch (err) {
    console.error(err)
    if (err.response) {
      const data = err.response.data
      if (typeof data === 'string') profileError.value = data
      else if (data.detail) profileError.value = data.detail
      else profileError.value = JSON.stringify(data)
    } else profileError.value = 'Ошибка соединения'
  } finally { saving.value = false }
}

const passwordForm = ref(null)
const passwordValid = ref(false)
const passwordLoading = ref(false)
const passwordError = ref('')
const passwordSuccess = ref(false)
const passwordData = reactive({ current: '', new: '', confirm: '' })
async function changePassword() {
  const { valid } = await passwordForm.value.validate()
  if (!valid) return
  passwordLoading.value = true
  passwordError.value = ''
  passwordSuccess.value = false
  const API_URL = 'http://localhost:8000/api'
  try {
    await axios.post(`${API_URL}/accounts/change-password/`, { old_password: passwordData.current, new_password: passwordData.new }, { headers: { Authorization: `Bearer ${authStore.accessToken}` } })
    passwordSuccess.value = true
    passwordData.current = ''
    passwordData.new = ''
    passwordData.confirm = ''
    passwordForm.value.resetValidation()
    showCurrent.value = false
    showNew.value = false
    showConfirm.value = false
  } catch (err) {
    if (err.response?.data) passwordError.value = err.response.data.detail || JSON.stringify(err.response.data)
    else passwordError.value = 'Ошибка соединения'
  } finally { passwordLoading.value = false }
}

const readingForm = ref(null)
const readingValid = ref(false)
const newReading = ref({ meter_type: '', value: '' })
const readingSuccess = ref(false)
const meterTypes = [
  { text: 'Горячая вода', value: 'hot' },
  { text: 'Холодная вода', value: 'cold' },
  { text: 'Электричество', value: 'electricity' },
]
async function submitReading() {
  const { valid } = await readingForm.value.validate()
  if (!valid) return
  try {
    await readingsStore.createReading({ meter_type: newReading.value.meter_type, value: parseFloat(newReading.value.value) })
    readingSuccess.value = true
    newReading.value = { meter_type: '', value: '' }
    readingForm.value.resetValidation()
    setTimeout(() => (readingSuccess.value = false), 3000)
  } catch (err) {}
}
function getMeterTypeText(type) {
  const map = { hot: 'ГВС', cold: 'ХВС', electricity: 'Электричество' }
  return map[type] || type
}

const newRequestDialog = ref(false)
const requestValid = ref(false)
const requestForm = ref(null)
const requestError = ref('')
const newRequest = reactive({ category: '', title: '', description: '' })
const editRequestDialog = ref(false)
const editRequestValid = ref(false)
const editRequestForm = ref(null)
const editError = ref('')
const editingRequest = reactive({ id: null, category: '', title: '', description: '' })
const requestCategories = [
  { text: 'Сантехника', value: 'plumbing' },
  { text: 'Электрика', value: 'electrical' },
  { text: 'Уборка', value: 'cleaning' },
  { text: 'Ремонт', value: 'repair' },
  { text: 'Другое', value: 'other' },
]
function openNewRequestDialog() {
  newRequestDialog.value = true
  newRequest.category = ''
  newRequest.title = ''
  newRequest.description = ''
  requestError.value = ''
}
function closeRequestDialog() { newRequestDialog.value = false }
async function submitRequest() {
  const { valid } = await requestForm.value.validate()
  if (!valid) return
  try {
    await requestsStore.createRequest({ title: newRequest.title, description: newRequest.description, category: newRequest.category })
    closeRequestDialog()
  } catch (err) { requestError.value = 'Ошибка при создании заявки' }
}
function editRequest(req) {
  editingRequest.id = req.id
  editingRequest.category = req.category
  editingRequest.title = req.title
  editingRequest.description = req.description
  editRequestDialog.value = true
  editError.value = ''
}
function closeEditDialog() {
  editRequestDialog.value = false
  editingRequest.id = null
}
async function updateRequest() {
  const { valid } = await editRequestForm.value.validate()
  if (!valid) return
  try {
    await requestsStore.updateRequest(editingRequest.id, { title: editingRequest.title, description: editingRequest.description, category: editingRequest.category })
    closeEditDialog()
  } catch (err) { editError.value = 'Ошибка при обновлении заявки' }
}
async function deleteRequest(id) {
  if (confirm('Вы уверены?')) {
    try { await requestsStore.deleteRequest(id) }
    catch (err) { alert('Ошибка удаления') }
  }
}

const myRequests = computed(() => {
  if (!user.value) return []
  return requestsStore.requests.filter(r => r.user === user.value.id)
})
const myReadings = computed(() => {
  if (!user.value) return []
  return readingsStore.readings.filter(r => r.user === user.value.id)
})
function getStatusColor(status) {
  const map = { new: 'error', in_progress: 'warning', completed: 'success', cancelled: 'grey' }
  return map[status] || 'grey'
}
function getStatusText(status) {
  const map = { new: 'Новая', in_progress: 'В работе', completed: 'Выполнена', cancelled: 'Отменена' }
  return map[status] || status
}
function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('ru-RU')
}
</script>

<style scoped>
.profile-info {
  font-size: 1.1rem;
  line-height: 1.8;
}
.info-row {
  margin-bottom: 12px;
  color: #333;
}

/* Увеличенные кнопки */
.btn-custom {
  background-color: white !important;
  color: #333333 !important;
  transition: all 0.3s ease;
  border-radius: 8px;
  padding: 0 24px !important;
  margin: 0 4px;
  box-shadow: none !important;
  border: 2px solid transparent !important;
  min-width: 140px !important;
  font-size: 1.05rem !important;
  line-height: 2.2rem;
}
.btn-custom:hover {
  background-color: #CBB799 !important;
  color: white !important;
  border: 2px solid black !important;
}
.btn-custom:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background-color: white !important;
  color: #333333 !important;
  border: 2px solid transparent !important;
}
.btn-custom:disabled:hover {
  background-color: white !important;
  color: #333333 !important;
  border: 2px solid transparent !important;
}

/* Поля ввода с увеличенными отступами */
:deep(.v-field) {
  min-height: 108px !important;
  max-height: 108px !important;
}
:deep(.v-field__input) {
  padding-top: 64px !important;
  padding-bottom: 12px !important;
  font-size: 1.1rem !important;
}
:deep(.v-label) {
  top: 32px !important;
  font-size: 1rem !important;
  transform: none !important;
  color: rgba(0,0,0,0.7) !important;
}
:deep(.v-select .v-field__input) {
  padding-top: 64px !important;
  padding-bottom: 12px !important;
}
:deep(.v-select .v-label) {
  top: 32px !important;
  font-size: 1rem !important;
  transform: none !important;
}
:deep(.v-text-field input),
:deep(.v-text-field label),
:deep(.v-select .v-select__selection),
:deep(.v-select .v-select__selection-text) {
  font-size: 1.1rem !important;
}

.v-list-item-title {
  font-size: 1.1rem !important;
  font-weight: 500;
}
.v-list-item-subtitle {
  font-size: 1rem !important;
}
.readings-scroll .v-chip {
  font-size: 0.85rem;
}

.request-info .text-h6 {
  font-size: 1.1rem !important;
  font-weight: 500;
}
.request-info .text-body-2 {
  font-size: 1rem !important;
}
.request-info .text-caption {
  font-size: 0.9rem !important;
}

.card-title {
  background-color: #CBB799 !important;
  color: #333333 !important;
  padding: 12px 16px !important;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  margin: -1px -1px 0 -1px;
  font-size: 1.2rem !important;
  font-weight: 500;
}

.readings-scroll {
  overflow-y: auto;
  max-height: 300px;
}

.v-card {
  border: 2px solid #CBB799 !important;
}
</style>