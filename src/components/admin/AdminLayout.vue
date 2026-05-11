<template>
  <div class="h-screen bg-slate-100 flex flex-col md:flex-row overflow-hidden">

    <!-- Mobile overlay (drawer backdrop) -->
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

    <!-- Sidebar (desktop always visible / mobile slide-in drawer) -->
    <aside
      class="fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 flex flex-col
             md:relative md:w-56 md:translate-x-0 md:shrink-0
             transition-transform duration-250 ease-in-out"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
    >
      <!-- Brand -->
      <div class="flex items-center gap-2.5 px-4 h-[62px] border-b border-white/10 shrink-0">
        <RouterLink to="/" class="flex items-center gap-2 group" @click="sidebarOpen = false">
          <div class="w-7 h-7 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center group-hover:bg-white/20 transition-colors">
            <img src="../../assets/logo_macabi.png" alt="Macabi" class="w-4 h-4 object-contain" />
          </div>
          <span class="text-white font-bold text-sm tracking-tight">Macabi</span>
        </RouterLink>
        <span class="text-[9px] font-bold uppercase tracking-widest text-indigo-300 bg-indigo-500/20 px-1.5 py-0.5 rounded">
          Admin
        </span>
        <button
          @click="sidebarOpen = false"
          class="ml-auto md:hidden p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Cerrar menú"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Nav -->
      <nav class="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        <p class="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-3 pb-2 pt-1">Panel</p>
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          @click="sidebarOpen = false"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150"
          :class="isActive(item.to)
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-slate-400 hover:text-white hover:bg-white/8'"
        >
          <component :is="item.icon" class="w-4 h-4 shrink-0" />
          {{ item.label }}
        </RouterLink>
      </nav>

      <!-- Back to site -->
      <div class="px-2 pb-4 shrink-0">
        <RouterLink
          to="/"
          @click="sidebarOpen = false"
          class="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-500 hover:text-slate-300 hover:bg-white/5 text-sm transition-colors"
        >
          <ExternalLink class="w-4 h-4" />
          Ver sitio
        </RouterLink>
      </div>
    </aside>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Topbar -->
      <header class="h-[62px] bg-white border-b border-slate-200 flex items-center px-4 sm:px-6 gap-3 shrink-0">
        <!-- Hamburger (tablet slide-in trigger, hidden on mobile where bottom nav is used) -->
        <button
          @click="sidebarOpen = true"
          class="hidden sm:flex md:hidden p-2 -ml-1 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          aria-label="Abrir menú"
        >
          <MenuIcon class="w-5 h-5" />
        </button>

        <div class="flex-1 min-w-0">
          <h1 class="text-base font-semibold text-slate-800 truncate">{{ pageTitle }}</h1>
        </div>

        <div class="flex items-center gap-2 text-sm text-slate-400 shrink-0">
          <div class="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center">
            <ShieldCheck class="w-4 h-4 text-indigo-600" />
          </div>
          <span class="hidden sm:inline">Administrador</span>
        </div>
      </header>

      <!-- Page content — with bottom padding on mobile for the bottom nav -->
      <main class="flex-1 overflow-y-auto p-4 sm:p-6 pb-20 sm:pb-6">
        <slot />
      </main>
    </div>

    <!-- Bottom nav (mobile only, xs screens) -->
    <nav class="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-900 border-t border-white/10 flex">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 text-center transition-colors duration-150"
        :class="isActive(item.to) ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'"
      >
        <component :is="item.icon" class="w-5 h-5 shrink-0" />
        <span class="text-[9px] font-semibold tracking-wide leading-none">{{ item.shortLabel }}</span>
      </RouterLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  FolderKanban, ExternalLink, ShieldCheck, UtensilsCrossed,
  CalendarDays, Truck, Users, LayoutDashboard, Menu as MenuIcon, X
} from 'lucide-vue-next'

const route = useRoute()
const sidebarOpen = ref(false)

watch(() => route.path, () => {
  sidebarOpen.value = false
})

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', shortLabel: 'Inicio', icon: LayoutDashboard },
  { to: '/admin/projects', label: 'Proyectos', shortLabel: 'Proyectos', icon: FolderKanban },
  { to: '/admin/meals', label: 'Comidas', shortLabel: 'Comidas', icon: UtensilsCrossed },
  { to: '/admin/menus', label: 'Menús', shortLabel: 'Menús', icon: CalendarDays },
  { to: '/admin/transfers', label: 'Traslados', shortLabel: 'Traslados', icon: Truck },
  { to: '/admin/users', label: 'Usuarios', shortLabel: 'Usuarios', icon: Users },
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
