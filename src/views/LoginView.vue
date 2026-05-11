<template>
  <div class="min-h-screen min-h-dvh relative flex items-center justify-center overflow-hidden px-4 py-8">
    <!-- Background gradient -->
    <div class="absolute inset-0 bg-gradient-to-br from-indigo-950 via-indigo-800 to-sky-700"></div>

    <!-- Floating orbs -->
    <div
      class="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-indigo-600/25 blur-3xl"
      style="animation: float1 8s ease-in-out infinite;"
    ></div>
    <div
      class="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-sky-500/20 blur-3xl"
      style="animation: float2 10s ease-in-out infinite;"
    ></div>
    <div
      class="absolute top-1/2 -translate-y-1/2 left-1/4 w-[300px] h-[300px] rounded-full bg-violet-600/15 blur-3xl"
      style="animation: float3 12s ease-in-out infinite;"
    ></div>

    <!-- Dot pattern overlay -->
    <div
      class="absolute inset-0 opacity-[0.05]"
      style="background-image: radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px); background-size: 28px 28px;"
    ></div>

    <!-- Card -->
    <div class="relative w-full max-w-sm z-10" style="animation: slideUp 0.5s cubic-bezier(0.16,1,0.3,1) both;">
      <div class="bg-white rounded-3xl shadow-[0_32px_80px_-8px_rgba(0,0,0,0.45)] overflow-hidden">
        <!-- Gradient top accent -->
        <div class="h-[3px] bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400"></div>

        <div class="px-6 pt-9 pb-8 sm:px-8 sm:pt-10 sm:pb-10">

          <!-- Logo + branding -->
          <div class="flex flex-col items-center mb-8">
            <div class="relative mb-5">
              <!-- Glow ring -->
              <div class="absolute inset-0 rounded-[24px] bg-gradient-to-br from-indigo-500 to-sky-400 blur-md opacity-40 scale-110"></div>
              <div class="relative w-[68px] h-[68px] rounded-[22px] bg-gradient-to-br from-indigo-600 to-sky-500 flex items-center justify-center shadow-lg">
                <img src="../assets/logo_macabi.png" alt="Macabi" class="w-10 h-10 object-contain drop-shadow" />
              </div>
            </div>
            <h1 class="text-2xl font-extrabold text-slate-800 tracking-tight">Bienvenido</h1>
            <p class="text-sm text-slate-400 mt-1 font-medium text-center">Iniciá sesión en tu cuenta de Macabi</p>
          </div>

          <!-- Error alert -->
          <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 -translate-y-1 scale-98"
            enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0 scale-100"
            leave-to-class="opacity-0 -translate-y-1 scale-98"
          >
            <div
              v-if="error"
              class="mb-5 flex items-start gap-3 px-4 py-3.5 rounded-2xl bg-red-50 border border-red-200/80 text-red-700"
            >
              <svg class="w-5 h-5 text-red-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
              <span class="text-sm font-medium leading-snug">{{ error }}</span>
            </div>
          </Transition>

          <!-- Form -->
          <form @submit.prevent="handleLogin" class="space-y-4">

            <!-- Email field -->
            <div class="space-y-1.5">
              <label for="email" class="block text-sm font-semibold text-slate-700">Email</label>
              <div class="relative group">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                  </svg>
                </div>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  inputmode="email"
                  autocomplete="email"
                  autocapitalize="off"
                  autocorrect="off"
                  spellcheck="false"
                  required
                  placeholder="tu@email.com"
                  :disabled="loading"
                  class="w-full pl-10 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 text-[15px] focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-300 focus:bg-white transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <!-- Password field -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label for="password" class="block text-sm font-semibold text-slate-700">Contraseña</label>
                <button
                  type="button"
                  tabindex="-1"
                  class="text-xs font-medium text-indigo-500 hover:text-indigo-700 transition-colors focus:outline-none"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div class="relative group">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 group-focus-within:text-indigo-500 transition-colors" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                </div>
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  required
                  placeholder="••••••••"
                  :disabled="loading"
                  class="w-full pl-10 pr-12 py-3.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 text-[15px] focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-300 focus:bg-white transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                  :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  tabindex="-1"
                >
                  <svg v-if="!showPassword" class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                  <svg v-else class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Submit button -->
            <button
              type="submit"
              :disabled="loading"
              class="mt-2 w-full py-4 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 text-white text-[15px] font-bold tracking-wide hover:from-indigo-700 hover:to-sky-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-500/25 active:scale-[0.98]"
            >
              <Transition
                enter-active-class="transition duration-150"
                enter-from-class="opacity-0 scale-75"
                enter-to-class="opacity-100 scale-100"
                leave-active-class="transition duration-100"
                leave-from-class="opacity-100 scale-100"
                leave-to-class="opacity-0 scale-75"
                mode="out-in"
              >
                <span v-if="!loading" key="text" class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                  </svg>
                  Ingresar
                </span>
                <span v-else key="loading" class="flex items-center gap-2.5">
                  <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  Iniciando sesión...
                </span>
              </Transition>
            </button>
          </form>
        </div>
      </div>

      <!-- Footer -->
      <p class="text-center text-white/35 text-xs mt-6 font-medium tracking-wide">
        © {{ new Date().getFullYear() }} Macabi · Todos los derechos reservados
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '../services/authService'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { setAuth, isAdmin } = useAuth()

const form = ref({ email: '', password: '' })
const showPassword = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)

async function handleLogin() {
  error.value = null
  loading.value = true
  try {
    const data = await login(form.value)
    setAuth(data)
    if (isAdmin.value) {
      router.push('/admin')
    } else {
      router.push('/')
    }
  } catch (err: unknown) {
    error.value = err instanceof Error ? err.message : 'Ocurrió un error inesperado'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
@keyframes float1 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -20px) scale(1.05); }
  66% { transform: translate(-20px, 15px) scale(0.97); }
}
@keyframes float2 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(-40px, 20px) scale(1.08); }
  66% { transform: translate(20px, -30px) scale(0.95); }
}
@keyframes float3 {
  0%, 100% { transform: translate(-50%, -50%) scale(1); }
  50% { transform: translate(-50%, -50%) scale(1.15); }
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0)    scale(1); }
}
</style>
