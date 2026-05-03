<template>
  <v-app>
    <!-- Шапка -->
    <v-app-bar
      app
      color="primary"
      elevation="2"
      style="--hover-bg: #CBB799;"
    >
      <v-app-bar-title class="text-dark">ТСЖ "Наш дом"</v-app-bar-title>
      <v-spacer></v-spacer>
      <v-btn to="/" class="btn-custom">Главная</v-btn>
      <v-btn to="/profile" v-if="isAuthenticated" class="btn-custom">Личный кабинет</v-btn>
      <v-btn to="/admin" v-if="isAdmin" class="btn-custom">Кабинет председателя</v-btn>
      <v-btn v-if="!isAuthenticated" to="/login" class="btn-custom">Вход</v-btn>
      <v-btn v-else @click="logout" class="btn-custom">Выйти</v-btn>
    </v-app-bar>

    <!-- Основная область (без контейнера) -->
    <v-main style="background-color: #FDFBD4; display: flex; flex-direction: column; flex: 1 1 auto;">
      <router-view />
    </v-main>

    <v-footer
      color="primary"
      elevation="2"
      class="compact-footer px-4 d-flex align-center"
      style="--hover-bg: #CBB799;"
    >
      <span class="text-dark footer-text">&copy; 2026 ТСЖ "Наш дом"</span>
    </v-footer>
  </v-app>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const isAuthenticated = computed(() => authStore.isAuthenticated)
const isAdmin = computed(() => authStore.user?.role === 'admin')

const logout = () => {
  authStore.logout()
  router.push('/')
}
</script>

<style>
html, body, .v-application {
  font-family: 'Nunito', sans-serif !important;
}

.btn-custom {
  background-color: white !important;
  color: #333333 !important;
  transition: all 0.3s ease;
  border-radius: 8px;
  padding: 0 12px;
  margin: 0 4px;
  box-shadow: none !important;
  border: 2px solid transparent !important;
}
.btn-custom:hover {
  background-color: var(--hover-bg) !important;
  color: white !important;
  border: 2px solid black !important;
}
.text-dark {
  color: #333333 !important;
}

.compact-footer {
  height: 48px !important;
  min-height: 48px !important;
  max-height: 48px !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  margin: 0 !important;
  overflow: hidden !important;
}
.footer-text {
  font-size: 1rem !important;
  line-height: 48px !important;
  display: block;
}
</style>