<template>
  <div class="d-flex flex-1 align-center justify-center" style="min-height: 0;">
    <v-card class="rounded-xl" width="100%" max-width="600">
      <v-card-title>Регистрация</v-card-title>
      <v-card-text>
        <v-form ref="formRef" v-model="valid" @submit.prevent="handleRegister">
          <!-- Логин (username) -->
          <v-text-field
            v-model="form.username"
            :rules="[rules.required, rules.minLength(3)]"
            label="Логин"
            required
            outlined
            prepend-icon="mdi-account"
          ></v-text-field>

          <!-- Телефон -->
          <v-text-field
            v-model="form.phone"
            :rules="[rules.required, rules.phone]"
            label="Телефон"
            required
            outlined
            prepend-icon="mdi-phone"
            placeholder="+7XXXXXXXXXX"
          ></v-text-field>

          <!-- Email -->
          <v-text-field
            v-model="form.email"
            :rules="[rules.required, rules.email]"
            label="Email"
            type="email"
            required
            outlined
            prepend-icon="mdi-email"
          ></v-text-field>

          <!-- Пароль -->
          <v-text-field
            v-model="form.password"
            :rules="[rules.required, rules.minLength(6)]"
            label="Пароль"
            type="password"
            required
            outlined
            prepend-icon="mdi-lock"
          ></v-text-field>

          <!-- Подтверждение пароля -->
          <v-text-field
            v-model="form.password2"
            :rules="[rules.required, rules.matchPassword]"
            label="Подтверждение пароля"
            type="password"
            required
            outlined
            prepend-icon="mdi-lock-check"
          ></v-text-field>

          <!-- Имя -->
          <v-text-field
            v-model="form.first_name"
            :rules="[rules.required]"
            label="Имя"
            required
            outlined
            prepend-icon="mdi-account-outline"
          ></v-text-field>

          <!-- Фамилия -->
          <v-text-field
            v-model="form.last_name"
            :rules="[rules.required]"
            label="Фамилия"
            required
            outlined
            prepend-icon="mdi-account-outline"
          ></v-text-field>

          <!-- Квартира -->
          <v-text-field
            v-model="form.apartment"
            :rules="[rules.required]"
            label="Квартира"
            required
            outlined
            prepend-icon="mdi-home"
          ></v-text-field>

          <!-- Кнопка -->
          <v-btn
            type="submit"
            class="btn-custom"
            block
            :loading="loading"
            :disabled="!valid || loading"
          >
            Зарегистрироваться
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
          Уже есть аккаунт?
          <router-link to="/login">Войти</router-link>
        </p>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const form = reactive({
  username: '',
  phone: '',
  email: '',
  password: '',
  password2: '',
  first_name: '',
  last_name: '',
  apartment: '',
})

const valid = ref(false)
const loading = ref(false)
const serverError = ref('')
const formRef = ref(null)

const rules = {
  required: v => !!v || 'Обязательное поле',
  minLength: len => v => !v || v.length >= len || `Минимум ${len} символов`,
  email: v => /.+@.+\..+/.test(v) || 'Введите корректный email',
  phone: v => /^\+?[0-9]{10,15}$/.test(v.replace(/\D/g, '')) || 'Введите корректный телефон (10-15 цифр)',
  matchPassword: v => v === form.password || 'Пароли не совпадают',
}

async function handleRegister() {
  const { valid: isValid } = await formRef.value.validate()
  if (!isValid) return

  loading.value = true
  serverError.value = ''

  const registerData = {
    username: form.username,
    phone: form.phone,
    email: form.email,
    password: form.password,
    first_name: form.first_name,
    last_name: form.last_name,
    apartment: form.apartment,
  }

  const success = await authStore.register(registerData)

  loading.value = false

  if (success) {
    router.push('/profile')
  } else {
    serverError.value = 'Ошибка регистрации. Возможно, логин, телефон или email уже используются.'
  }
}
</script>

<style scoped>
.flex-1 {
  flex: 1;
}
</style>