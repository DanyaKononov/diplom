<template>
  <div class="d-flex flex-1 align-center justify-center" style="min-height: 0;">
    <v-card class="rounded-xl" width="100%" max-width="600">
      <v-card-title class="text-h4">Вход в личный кабинет</v-card-title>
      <v-card-text>
        <v-form ref="form" v-model="valid" @submit.prevent="handleLogin">
          <v-text-field
            v-model="username"
            :rules="[rules.required]"
            label="Логин"
            required
            outlined
            prepend-icon="mdi-account"
          ></v-text-field>

          <v-text-field
            v-model="password"
            :rules="[rules.required]"
            label="Пароль"
            type="password"
            required
            outlined
            prepend-icon="mdi-lock"
          ></v-text-field>

          <v-btn
            type="submit"
            class="btn-custom"
            block
            x-large
            :loading="loading"
            :disabled="!valid || loading"
          >
            Войти
          </v-btn>
        </v-form>

        <v-alert
          v-if="serverError"
          type="error"
          dense
          class="mt-4"
          dismissible
          @click:close="serverError = ''"
        >
          {{ serverError }}
        </v-alert>

        <v-divider class="my-4"></v-divider>
        <p class="text-center">
          Нет аккаунта?
          <router-link to="/register">Зарегистрироваться</router-link>
        </p>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const username = ref('')
const password = ref('')
const valid = ref(false)
const loading = ref(false)
const serverError = ref('')
const form = ref(null)

const rules = {
  required: v => !!v || 'Обязательное поле',
}

async function handleLogin() {
  const { valid } = await form.value.validate()
  if (!valid) return

  loading.value = true
  serverError.value = ''

  const success = await authStore.login(username.value, password.value)

  loading.value = false

  if (success) {
    router.push('/profile')
  } else {
    serverError.value = 'Неверный логин или пароль'
  }
}
</script>

<style scoped>
.flex-1 {
  flex: 1;
}
</style>