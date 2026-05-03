<template>
  <div>
    <!-- Hero секция (без отступов) -->
    <v-sheet
      style="background-color: #CBB799; --hover-bg: #CBB799;"
      height="400"
      class="d-flex align-center text-center"
    >
      <v-container fluid>
        <v-row justify="center">
          <v-col cols="12" md="8">
            <h1 class="text-h2 text-dark font-weight-bold mb-4">
              ТСЖ "Наш дом"
            </h1>
            <p class="text-h5 text-dark mb-6">
              Управляйте своим домом легко и удобно — передавайте показания,
              оставляйте заявки, будьте в курсе событий.
            </p>
            <v-btn
              v-if="!isAuthenticated"
              size="x-large"
              to="/login"
              class="btn-custom"
            >
              Войти в личный кабинет
            </v-btn>
            <v-btn
              v-else
              size="x-large"
              to="/profile"
              class="btn-custom"
            >
              Перейти в профиль
            </v-btn>
          </v-col>
        </v-row>
      </v-container>
    </v-sheet>

    <!-- Блок объявлений (с отступами) -->
    <v-container class="px-8 my-10">
      <v-row>
        <v-col cols="12">
          <h2 class="text-h2 text-center mb-8">Последние новости</h2>
        </v-col>
        <v-col v-if="announcementsStore.loading" cols="12" class="text-center">
          <v-progress-circular indeterminate color="primary"></v-progress-circular>
        </v-col>
        <v-col v-else-if="announcementsStore.error" cols="12" class="text-center">
          <v-alert type="error">{{ announcementsStore.error }}</v-alert>
        </v-col>
        <v-col v-else-if="announcementsStore.announcements.length === 0" cols="12" class="text-center">
          <p>Нет объявлений</p>
        </v-col>
        <v-col v-for="item in announcementsStore.announcements" :key="item.id" cols="12" md="6">
          <v-card
            color="primary"
            class="hover-card announcement-card rounded-xl"
            flat
            style="--hover-bg: #CBB799;"
            @click="openAnnouncement(item)"
          >
            <v-row no-gutters>
              <v-col cols="12" sm="4" class="d-flex align-center justify-center">
                <div class="date-box">
                  <v-icon size="108" class="mb-2 text-dark">mdi-calendar</v-icon>
                  <div class="text-h5 text-dark">{{ formatDate(item.created_at) }}</div>
                </div>
              </v-col>
              <v-col cols="12" sm="8">
                <v-card-title class="text-h5 text-dark">{{ item.title }}</v-card-title>
                <v-card-subtitle class="text-dark">{{ formatDate(item.created_at) }}</v-card-subtitle>
                <v-card-text class="text-dark">{{ truncateText(item.content, 100) }}</v-card-text>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <!-- Диалог с полным объявлением -->
    <v-dialog v-model="dialogVisible" max-width="600">
      <v-card v-if="selectedAnnouncement" class="rounded-xl">
        <v-card-title class="text-h4 text-primary">{{ selectedAnnouncement.title }}</v-card-title>
        <v-card-subtitle class="text-h6">{{ formatDate(selectedAnnouncement.created_at) }}</v-card-subtitle>
        <v-card-text class="text-body-1" style="white-space: pre-line;">
          {{ selectedAnnouncement.content }}
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" class="btn-custom" @click="dialogVisible = false">Закрыть</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Призыв к действию (без отступов) -->
    <v-sheet
      style="background-color: #CBB799; --hover-bg: #CBB799;"
      class="py-10 elevation-4"
    >
      <v-container fluid class="text-center">
        <h2 class="text-h4 text-dark mb-4">Хотите всегда быть в курсе?</h2>
        <p class="text-h6 text-dark mb-6">
          Подпишитесь на уведомления в Telegram или просто заходите в личный кабинет.
        </p>
        <v-btn
          v-if="!isAuthenticated"
          size="x-large"
          to="/login"
          class="btn-custom"
        >
          Присоединиться
        </v-btn>
      </v-container>
    </v-sheet>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useAnnouncementsStore } from '@/stores/announcements'

const authStore = useAuthStore()
const announcementsStore = useAnnouncementsStore()

const isAuthenticated = computed(() => authStore.isAuthenticated)

// Для диалога объявления
const dialogVisible = ref(false)
const selectedAnnouncement = ref(null)

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}

function truncateText(text, maxLength) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

function openAnnouncement(item) {
  selectedAnnouncement.value = item
  dialogVisible.value = true
}

onMounted(() => {
  announcementsStore.fetchAnnouncements()
})
</script>

<style scoped>
.hover-card {
  transition: all 0.3s ease;
  cursor: pointer;
}
.hover-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.3) !important;
}
.announcement-card {
  min-height: 200px;
}
.rounded-xl {
  border-radius: 16px !important;
}
.text-dark {
  color: #333333 !important;
}
.date-box {
  background-color: #b8a07f;
  border-radius: 12px;
  padding: 24px 20px;
  text-align: center;
  max-width: 220px;
  margin: 12px 0;
}
.elevation-4 {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}
</style>