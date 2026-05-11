<template>
  <header class="sticky top-0 z-50">
    <div class="absolute inset-0 bg-gradient-to-r from-indigo-700 via-indigo-600 to-sky-500"></div>
    <div
      class="absolute inset-0 opacity-[0.06]"
      style="background-image: radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px); background-size: 24px 24px;"
    ></div>

    <!-- Main bar -->
    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-[62px]">

        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-2.5 group focus-visible:outline-none">
          <div class="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center flex-shrink-0 group-hover:bg-white/25 transition-all duration-200 shadow-sm">
            <img src="../../assets/logo_macabi.png" alt="Macabi" class="w-6 h-6 object-contain" />
          </div>
          <span class="font-bold text-white text-lg tracking-tight">Macabi</span>
        </router-link>

        <!-- Desktop nav (md+) -->
        <div class="hidden md:flex items-center gap-2">
          <RouterLink
            v-if="isAdmin"
            to="/admin"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-all duration-200 text-white text-sm font-medium"
          >
            <ShieldCheck class="w-4 h-4" />
            Admin
          </RouterLink>

          <!-- Mis reservas dropdown -->
          <div class="relative" ref="dropdownRef">
            <button
              @click="open = !open"
              class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 hover:bg-white/25 transition-all duration-200 text-white text-sm font-medium focus-visible:outline-none"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5" />
              </svg>
              Mis reservas
              <span
                v-if="summaries.length > 0"
                class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-sky-300 text-indigo-900 text-[11px] font-bold leading-none"
              >{{ summaries.length }}</span>
              <svg
                class="w-3.5 h-3.5 opacity-70 transition-transform duration-200"
                :class="open ? 'rotate-180' : ''"
                fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
              </svg>
            </button>

            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100 translate-y-0"
              leave-to-class="opacity-0 translate-y-1"
            >
              <div v-if="open" class="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
                <div class="px-4 pt-3 pb-2 border-b border-slate-100">
                  <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mis proyectos</p>
                </div>
                <div v-if="loading" class="p-4 space-y-2">
                  <div v-for="i in 2" :key="i" class="h-14 rounded-xl bg-slate-100 animate-pulse"></div>
                </div>
                <div v-else-if="summaries.length === 0" class="px-4 py-6 text-center">
                  <p class="text-sm text-slate-400">No estás inscripto en ningún proyecto.</p>
                </div>
                <ul v-else class="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                  <li v-for="s in summaries" :key="s.project.id">
                    <RouterLink
                      :to="`/projects/${s.project.id}`"
                      @click="open = false"
                      class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors group"
                    >
                      <div class="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 group-hover:bg-indigo-100 transition-colors">
                        <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5" />
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-semibold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">{{ s.project.name }}</p>
                        <div class="flex items-center gap-2 mt-0.5">
                          <span class="text-[11px] text-slate-400">{{ formatDate(s.project.date) }}</span>
                          <span v-if="s.mealBookings.length > 0" class="text-[11px] text-orange-500 font-medium">· {{ s.mealBookings.length }} comida{{ s.mealBookings.length !== 1 ? 's' : '' }}</span>
                          <span v-if="s.transferBookings.length > 0" class="text-[11px] text-sky-500 font-medium">· {{ s.transferBookings.length }} traslado{{ s.transferBookings.length !== 1 ? 's' : '' }}</span>
                        </div>
                      </div>
                      <svg class="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                      </svg>
                    </RouterLink>
                  </li>
                </ul>
              </div>
            </Transition>
          </div>

          <!-- User chip -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm">
            <div class="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-300 to-sky-300 flex items-center justify-center text-indigo-900 text-[11px] font-bold">
              {{ userInitial }}
            </div>
            <span class="font-medium">{{ user?.name }}</span>
          </div>

          <!-- Logout -->
          <button
            @click="handleLogout"
            title="Cerrar sesión"
            class="flex items-center justify-center w-8 h-8 rounded-xl bg-white/10 border border-white/20 hover:bg-red-500/30 hover:border-red-400/40 transition-all duration-200 text-white/70 hover:text-white focus:outline-none"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15M12 9l3 3m0 0-3 3m3-3H2.25" />
            </svg>
          </button>
        </div>

        <!-- Mobile right (< md) -->
        <div class="flex md:hidden items-center gap-2">
          <!-- Avatar with badge -->
          <div class="relative">
            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-300 to-sky-300 flex items-center justify-center text-indigo-900 text-sm font-bold select-none">
              {{ userInitial }}
            </div>
            <span
              v-if="summaries.length > 0"
              class="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full bg-sky-300 text-indigo-900 text-[10px] font-bold flex items-center justify-center border-2 border-indigo-600"
            >{{ summaries.length }}</span>
          </div>

          <!-- Hamburger button -->
          <button
            @click="mobileMenuOpen = !mobileMenuOpen"
            class="flex items-center justify-center w-9 h-9 rounded-xl bg-white/15 border border-white/20 hover:bg-white/25 transition-all duration-200 text-white focus:outline-none"
            :aria-label="mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'"
          >
            <svg v-if="!mobileMenuOpen" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

      </div>
    </div>

    <!-- Mobile menu panel -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="mobileMenuOpen"
        class="md:hidden relative bg-white border-t border-white/20 shadow-2xl max-h-[calc(100dvh-62px)] overflow-y-auto"
      >
        <div class="px-4 py-4 space-y-1">

          <!-- User info -->
          <div class="flex items-center gap-3 px-3 py-3">
            <div class="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-sky-400 flex items-center justify-center text-white font-bold text-base shrink-0">
              {{ userInitial }}
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-slate-800 truncate">{{ user?.name }}</p>
              <p v-if="isAdmin" class="text-xs text-indigo-500 font-medium mt-0.5">Administrador</p>
              <p v-else class="text-xs text-slate-400 mt-0.5">Usuario</p>
            </div>
          </div>

          <div class="border-t border-slate-100 !my-3"></div>

          <!-- Admin link -->
          <RouterLink
            v-if="isAdmin"
            to="/admin"
            @click="mobileMenuOpen = false"
            class="flex items-center gap-3 px-3 py-3.5 rounded-2xl hover:bg-indigo-50 text-slate-700 font-medium transition-colors"
          >
            <div class="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
              <ShieldCheck class="w-5 h-5 text-indigo-500" />
            </div>
            <span>Panel de administración</span>
            <svg class="w-4 h-4 text-slate-300 ml-auto" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </RouterLink>

          <!-- Mis proyectos section -->
          <div class="px-3 pt-1 pb-2">
            <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Mis proyectos</p>

            <div v-if="loading" class="space-y-2">
              <div v-for="i in 2" :key="i" class="h-16 rounded-2xl bg-slate-100 animate-pulse"></div>
            </div>

            <div v-else-if="summaries.length === 0" class="py-4 text-center">
              <p class="text-sm text-slate-400">No estás inscripto en ningún proyecto.</p>
            </div>

            <ul v-else class="space-y-1">
              <li v-for="s in summaries" :key="s.project.id">
                <RouterLink
                  :to="`/projects/${s.project.id}`"
                  @click="mobileMenuOpen = false"
                  class="flex items-center gap-3 px-3 py-3 rounded-2xl hover:bg-slate-50 transition-colors group"
                >
                  <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 group-hover:bg-indigo-100 transition-colors">
                    <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5" />
                    </svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">{{ s.project.name }}</p>
                    <div class="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span class="text-[11px] text-slate-400">{{ formatDate(s.project.date) }}</span>
                      <span v-if="s.mealBookings.length > 0" class="text-[11px] text-orange-500 font-medium">· {{ s.mealBookings.length }} comida{{ s.mealBookings.length !== 1 ? 's' : '' }}</span>
                      <span v-if="s.transferBookings.length > 0" class="text-[11px] text-sky-500 font-medium">· {{ s.transferBookings.length }} traslado{{ s.transferBookings.length !== 1 ? 's' : '' }}</span>
                    </div>
                  </div>
                  <svg class="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </RouterLink>
              </li>
            </ul>
          </div>

          <div class="border-t border-slate-100 !my-3"></div>

          <!-- Logout -->
          <button
            @click="handleLogout"
            class="w-full flex items-center gap-3 px-3 py-3.5 rounded-2xl hover:bg-red-50 text-slate-700 hover:text-red-600 font-medium transition-colors"
          >
            <div class="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15M12 9l3 3m0 0-3 3m3-3H2.25" />
              </svg>
            </div>
            <span>Cerrar sesión</span>
          </button>

          <!-- Safe area spacer for iOS -->
          <div class="h-2"></div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ShieldCheck } from 'lucide-vue-next'
import { useMyDashboard } from '../../composables/useMyDashboard'
import { useAuth } from '../../composables/useAuth'
import { formatDate } from '../../utils/formatDate'

const { summaries, loading } = useMyDashboard()
const { user, isAdmin, clearAuth } = useAuth()
const router = useRouter()

const userInitial = computed(() => user.value?.name?.charAt(0).toUpperCase() ?? '?')

const open = ref(false)
const mobileMenuOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

function handleLogout() {
  clearAuth()
  router.push('/login')
}

function onClickOutside(e: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    open.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', onClickOutside))
</script>
