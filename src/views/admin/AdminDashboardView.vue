<template>
  <div class="space-y-6 animate-fade-in">

      <!-- Welcome header -->
      <div class="bg-gradient-to-br from-indigo-600 to-sky-500 rounded-2xl p-6 relative overflow-hidden">
        <div class="absolute inset-0 opacity-[0.07]"
          style="background-image: radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px); background-size: 24px 24px;"></div>
        <div class="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        <div class="relative">
          <p class="text-indigo-200 text-sm font-medium mb-1">Panel de administración</p>
          <h2 class="text-2xl font-bold text-white mb-1">Bienvenido, Administrador</h2>
          <p class="text-indigo-100 text-sm">Revisá el estado del sistema y gestioná todos los recursos de Macabi.</p>
        </div>
      </div>

      <!-- Stats grid -->
      <div>
        <h3 class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Resumen del sistema</h3>
        <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          <StatCard
            :icon="FolderKanban"
            label="Proyectos"
            :value="stats.projects"
            :loading="loading"
            to="/admin/projects"
            bg-class="bg-indigo-50"
            icon-class="text-indigo-600"
          />
          <StatCard
            :icon="UtensilsCrossed"
            label="Comidas"
            :value="stats.meals"
            :loading="loading"
            to="/admin/meals"
            bg-class="bg-orange-50"
            icon-class="text-orange-500"
          />
          <StatCard
            :icon="CalendarDays"
            label="Menús"
            :value="stats.menus"
            :loading="loading"
            to="/admin/menus"
            bg-class="bg-amber-50"
            icon-class="text-amber-600"
          />
          <StatCard
            :icon="Truck"
            label="Traslados"
            :value="stats.transfers"
            :loading="loading"
            to="/admin/transfers"
            bg-class="bg-sky-50"
            icon-class="text-sky-500"
          />
          <StatCard
            :icon="Users"
            label="Usuarios"
            :value="stats.users"
            :loading="loading"
            to="/admin/users"
            bg-class="bg-violet-50"
            icon-class="text-violet-600"
          />
        </div>
      </div>

      <!-- Quick access -->
      <div>
        <h3 class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Acceso rápido</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <RouterLink
            v-for="item in quickLinks"
            :key="item.to"
            :to="item.to"
            class="group bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4 hover:shadow-card-hover hover:border-indigo-200/60 hover:-translate-y-0.5 transition-all duration-200"
          >
            <div class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200" :class="item.bgClass">
              <component :is="item.icon" class="w-5 h-5" :class="item.iconClass" />
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{{ item.label }}</p>
              <p class="text-xs text-slate-400 mt-0.5 leading-relaxed">{{ item.description }}</p>
            </div>
            <ArrowRight class="w-4 h-4 text-slate-300 group-hover:text-indigo-400 shrink-0 mt-0.5 group-hover:translate-x-0.5 transition-all duration-200" />
          </RouterLink>
        </div>
      </div>

      <!-- Error notice (non-blocking) -->
      <div
        v-if="error"
        class="flex items-center gap-2.5 px-4 py-3 bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-xl"
      >
        <AlertCircle class="w-4 h-4 shrink-0" />
        No se pudieron cargar las estadísticas. Los accesos rápidos están disponibles igualmente.
      </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import {
  FolderKanban, UtensilsCrossed, CalendarDays, Truck, Users,
  ArrowRight, AlertCircle, UserPlus, BookOpen
} from 'lucide-vue-next'
import { adminGetAllUsers } from '../../services/adminUserService'
import { adminGetAllProjects } from '../../services/adminProjectService'
import { adminGetAllMeals } from '../../services/adminMealService'
import { adminGetAllMenus } from '../../services/adminMenuService'
import { adminGetAllTransfers } from '../../services/adminTransferService'
import StatCard from '../../components/shared/StatCard.vue'

const loading = ref(true)
const error = ref(false)

const stats = ref({
  projects: 0,
  meals: 0,
  menus: 0,
  transfers: 0,
  users: 0,
})

const quickLinks = [
  {
    to: '/admin/projects',
    label: 'Proyectos',
    description: 'Creá, editá y gestioná todos los proyectos y sus participantes.',
    icon: FolderKanban,
    bgClass: 'bg-indigo-50 group-hover:bg-indigo-100',
    iconClass: 'text-indigo-600',
  },
  {
    to: '/admin/meals',
    label: 'Comidas',
    description: 'Administrá el catálogo de platos disponibles para los menús.',
    icon: UtensilsCrossed,
    bgClass: 'bg-orange-50 group-hover:bg-orange-100',
    iconClass: 'text-orange-500',
  },
  {
    to: '/admin/menus',
    label: 'Menús',
    description: 'Asigná menús de almuerzo y cena a los proyectos existentes.',
    icon: BookOpen,
    bgClass: 'bg-amber-50 group-hover:bg-amber-100',
    iconClass: 'text-amber-600',
  },
  {
    to: '/admin/transfers',
    label: 'Traslados',
    description: 'Gestioná los traslados de ida y vuelta para cada proyecto.',
    icon: Truck,
    bgClass: 'bg-sky-50 group-hover:bg-sky-100',
    iconClass: 'text-sky-500',
  },
  {
    to: '/admin/users',
    label: 'Usuarios',
    description: 'Administrá los usuarios del sistema y sus roles de acceso.',
    icon: UserPlus,
    bgClass: 'bg-violet-50 group-hover:bg-violet-100',
    iconClass: 'text-violet-600',
  },
]

onMounted(async () => {
  try {
    const [projects, meals, menus, transfers, users] = await Promise.all([
      adminGetAllProjects(),
      adminGetAllMeals(),
      adminGetAllMenus(),
      adminGetAllTransfers(),
      adminGetAllUsers(),
    ])
    stats.value = {
      projects: projects.length,
      meals: meals.length,
      menus: menus.length,
      transfers: transfers.length,
      users: users.length,
    }
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>
