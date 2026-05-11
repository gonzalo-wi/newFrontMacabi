<template>
  <div class="h-screen bg-slate-100 flex flex-col md:flex-row overflow-hidden">

    <!-- Mobile/tablet overlay backdrop -->
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] md:hidden"
        @click="sidebarOpen = false"
      />
    </Transition>

    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 flex flex-col
             md:relative md:w-60 md:translate-x-0 md:shrink-0
             transition-transform duration-300 ease-in-out"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
    >
      <!-- Brand header -->
      <div class="flex items-center gap-2.5 px-4 h-16 border-b border-white/10 shrink-0">
        <RouterLink to="/" class="flex items-center gap-2.5 group flex-1 min-w-0" @click="sidebarOpen = false">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-900/40">
            <img src="../../assets/logo_macabi.png" alt="Macabi" class="w-5 h-5 object-contain" />
          </div>
          <div class="min-w-0">
            <span class="text-white font-bold text-[15px] tracking-tight block">Macabi</span>
            <span class="text-[9px] font-bold uppercase tracking-widest text-indigo-300/80">Panel Admin</span>
          </div>
        </RouterLink>
        <button
          @click="sidebarOpen = false"
          class="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Cerrar menú"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p class="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-3 pb-2.5">Navegación</p>
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          @click="sidebarOpen = false"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150"
          :class="isActive(item.to)
            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
            : 'text-slate-400 hover:text-white hover:bg-white/[0.07]'"
        >
          <component :is="item.icon" class="w-[18px] h-[18px] shrink-0" />
          {{ item.label }}
        </RouterLink>
      </nav>

      <!-- Footer -->
      <div class="px-3 pb-4 space-y-1 shrink-0 border-t border-white/10 pt-3">
        <RouterLink
          to="/"
          @click="sidebarOpen = false"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.07] text-[13.5px] font-medium transition-colors"
        >
          <ExternalLink class="w-[18px] h-[18px]" />
          Ver sitio
        </RouterLink>
        <button
          @click="handleLogout"
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:text-red-300 hover:bg-red-500/10 text-[13.5px] font-medium transition-colors"
        >
          <LogOut class="w-[18px] h-[18px]" />
          Cerrar sesión
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Topbar -->
      <header class="h-16 bg-white border-b border-slate-200 flex items-center px-4 gap-3 shrink-0 shadow-sm">
        <!-- Hamburger: visible on all non-desktop screens -->
        <button
          @click="sidebarOpen = true"
          class="md:hidden p-2 -ml-1 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          aria-label="Abrir menú"
        >
          <MenuIcon class="w-5 h-5" />
        </button>

        <!-- Page title -->
        <div class="flex-1 min-w-0">
          <h1 class="text-[15px] font-bold text-slate-800 truncate">{{ pageTitle }}</h1>
        </div>

        <!-- User chip -->
        <div class="flex items-center gap-2.5 shrink-0">
          <div class="flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
            <div class="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-sky-400 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              {{ userInitial }}
            </div>
            <div class="hidden sm:block leading-tight">
              <p class="text-[13px] font-semibold text-slate-700">{{ user?.name }}</p>
              <p class="text-[10px] text-slate-400 font-medium">Admin</p>
            </div>
          </div>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 overflow-y-auto p-4 md:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  FolderKanban, ExternalLink, ShieldCheck, UtensilsCrossed,
  CalendarDays, Truck, Users, LayoutDashboard, Menu as MenuIcon, X, LogOut
} from 'lucide-vue-next'
import { useAuth } from '../../composables/useAuth'

const route = useRoute()
const router = useRouter()
const { user, clearAuth } = useAuth()
const sidebarOpen = ref(false)

const userInitial = computed(() => user.value?.name?.charAt(0).toUpperCase() ?? '?')

watch(() => route.path, () => {
  sidebarOpen.value = false
})

function handleLogout() {
  clearAuth()
  router.push('/login')
}

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/projects', label: 'Proyectos', icon: FolderKanban },
  { to: '/admin/meals', label: 'Comidas', icon: UtensilsCrossed },
  { to: '/admin/menus', label: 'Menús', icon: CalendarDays },
  { to: '/admin/transfers', label: 'Traslados', icon: Truck },
  { to: '/admin/users', label: 'Usuarios', icon: Users },
]

function isActive(path: string) {
  return route.path.startsWith(path)
}

const pageTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/projects': 'Proyectos',
  '/admin/meals': 'Comidas',
  '/admin/menus': 'Menús',
  '/admin/transfers': 'Traslados',
  '/admin/users': 'Usuarios',
}

const pageTitle = computed(() => {
  for (const [prefix, title] of Object.entries(pageTitles)) {
    if (route.path.startsWith(prefix)) return title
  }
  return 'Panel Admin'
})
</script>
