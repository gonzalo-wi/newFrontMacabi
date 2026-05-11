import { ref, computed } from 'vue'
import type { LoginResponse } from '../services/authService'

export const AUTH_STORAGE_KEY = 'macabi_auth'

export interface AuthState {
  token: string
  id: number
  name: string
  firstName: string
  email: string
  role: 'ADMIN' | 'USER'
}

function loadFromStorage(): AuthState | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthState) : null
  } catch {
    return null
  }
}

// Module-level singleton state
const auth = ref<AuthState | null>(loadFromStorage())

export function useAuth() {
  const isAuthenticated = computed(() => auth.value !== null)
  const isAdmin = computed(() => auth.value?.role === 'ADMIN')
  const user = computed(() => auth.value)
  const token = computed(() => auth.value?.token ?? null)

  function setAuth(data: LoginResponse) {
    auth.value = data
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data))
  }

  function clearAuth() {
    auth.value = null
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  return { isAuthenticated, isAdmin, user, token, setAuth, clearAuth }
}
