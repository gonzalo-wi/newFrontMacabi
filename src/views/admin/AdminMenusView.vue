<template>
  <div class="space-y-5">
      <!-- Header -->
      <PageHeader title="Menús" description="Gestioná los menús de todos los proyectos">
        <button
          @click="openCreate"
          class="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
        >
          <Plus class="w-4 h-4" />
          Nuevo menú
        </button>
      </PageHeader>

      <!-- Filters row -->
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            v-model="search"
            type="text"
            placeholder="Buscar por proyecto o tipo..."
            class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 bg-white transition-colors"
          />
        </div>
        <!-- Type filter -->
        <div class="flex gap-2">
          <button
            v-for="opt in [{ value: '', label: 'Todos' }, { value: 'LUNCH', label: 'Almuerzo' }, { value: 'DINNER', label: 'Cena' }]"
            :key="opt.value"
            @click="typeFilter = opt.value"
            class="px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors"
            :class="typeFilter === opt.value
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'border-slate-200 text-slate-600 hover:border-indigo-400 bg-white'"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- Table card -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <!-- Loading -->
        <div v-if="loading" class="p-8 space-y-3">
          <div v-for="i in 4" :key="i" class="h-12 bg-slate-100 rounded-xl animate-pulse" />
        </div>

        <!-- Error -->
        <div v-else-if="error" class="flex flex-col items-center gap-3 py-16 text-center px-6">
          <AlertCircle class="w-8 h-8 text-red-400" />
          <p class="text-sm text-slate-500">{{ error }}</p>
          <button @click="fetchMenus" class="text-indigo-600 text-sm font-medium hover:underline">Reintentar</button>
        </div>

        <!-- Empty -->
        <div v-else-if="filtered.length === 0" class="flex flex-col items-center gap-3 py-16 text-center px-6">
          <CalendarDays class="w-8 h-8 text-slate-300" />
          <p class="text-sm text-slate-500">{{ search || typeFilter ? 'Sin resultados para los filtros aplicados.' : 'No hay menús todavía.' }}</p>
        </div>

        <!-- Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100 bg-slate-50">
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Proyecto</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Fecha</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Tipo</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 hidden md:table-cell">Estado</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 hidden lg:table-cell">Comidas</th>
                <th class="px-5 py-3 w-28"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr
                v-for="menu in filtered"
                :key="menu.id"
                class="hover:bg-slate-50/60 transition-colors group"
              >
                <td class="px-5 py-3.5">
                  <span class="font-semibold text-slate-800 line-clamp-1">{{ menu.projectName }}</span>
                </td>
                <td class="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                  {{ formatDate(menu.date) }}
                </td>
                <td class="px-5 py-3.5">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                    :class="menu.typeMenu === 'DINNER'
                      ? 'bg-violet-100 text-violet-700'
                      : 'bg-amber-100 text-amber-700'"
                  >
                    {{ menu.typeMenu === 'DINNER' ? 'Cena' : 'Almuerzo' }}
                  </span>
                </td>
                <td class="px-5 py-3.5 hidden md:table-cell">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                    :class="menu.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'"
                  >
                    {{ menu.active ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td class="px-5 py-3.5 hidden lg:table-cell text-slate-500">
                  {{ menu.meals.length }} comida{{ menu.meals.length !== 1 ? 's' : '' }}
                </td>
                <td class="px-5 py-3.5">
                  <div class="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      @click="openEdit(menu)"
                      class="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                      title="Editar"
                    >
                      <Pencil class="w-4 h-4" />
                    </button>
                    <button
                      @click="confirmDelete(menu)"
                      class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer count -->
        <div v-if="!loading && filtered.length > 0" class="px-5 py-2.5 border-t border-slate-100 text-xs text-slate-400">
          {{ filtered.length }} menú{{ filtered.length !== 1 ? 's' : '' }}
          <template v-if="search || typeFilter"> · filtrado{{ filtered.length !== 1 ? 's' : '' }}</template>
        </div>
      </div>

    <!-- Modals -->
    <MenuFormModal
      v-model="showForm"
      :edit-menu="editingMenu"
      @saved="onSaved"
    />

    <ConfirmModal
      v-model="showConfirm"
      title="Eliminar menú"
      :message="`¿Querés eliminar este menú del proyecto '${deletingMenu?.projectName}'?`"
      confirm-label="Eliminar"
      :loading="deleting"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Plus, Search, Pencil, Trash2, AlertCircle, CalendarDays } from 'lucide-vue-next'
import PageHeader from '../../components/shared/PageHeader.vue'
import MenuFormModal from '../../components/admin/MenuFormModal.vue'
import ConfirmModal from '../../components/admin/ConfirmModal.vue'
import { adminGetAllMenus, adminDeleteMenu } from '../../services/adminMenuService'
import type { Menu } from '../../types/menu'
import { formatDate } from '../../utils/formatDate'
import { useToast } from '../../composables/useToast'

const toast = useToast()
const menus = ref<Menu[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const search = ref('')
const typeFilter = ref('')

const showForm = ref(false)
const editingMenu = ref<Menu | null>(null)

const showConfirm = ref(false)
const deletingMenu = ref<Menu | null>(null)
const deleting = ref(false)

const filtered = computed(() => {
  return menus.value.filter((m) => {
    const matchType = !typeFilter.value || m.typeMenu === typeFilter.value
    const q = search.value.toLowerCase().trim()
    const matchSearch = !q ||
      m.projectName.toLowerCase().includes(q) ||
      m.typeMenu.toLowerCase().includes(q)
    return matchType && matchSearch
  })
})

async function fetchMenus() {
  loading.value = true
  error.value = null
  try {
    menus.value = await adminGetAllMenus()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingMenu.value = null
  showForm.value = true
}

function openEdit(menu: Menu) {
  editingMenu.value = menu
  showForm.value = true
}

function confirmDelete(menu: Menu) {
  deletingMenu.value = menu
  showConfirm.value = true
}

async function doDelete() {
  if (!deletingMenu.value) return
  deleting.value = true
  try {
    await adminDeleteMenu(deletingMenu.value.id)
    menus.value = menus.value.filter((m) => m.id !== deletingMenu.value!.id)
    showConfirm.value = false
    toast.success('Menú eliminado correctamente')
  } catch (e) {
    toast.error((e as Error).message)
  } finally {
    deleting.value = false
  }
}

function onSaved(menu: Menu) {
  const idx = menus.value.findIndex((m) => m.id === menu.id)
  if (idx >= 0) {
    menus.value[idx] = menu
    toast.success('Menú actualizado')
  } else {
    menus.value.unshift(menu)
    toast.success('Menú creado correctamente')
  }
}

onMounted(fetchMenus)
</script>
