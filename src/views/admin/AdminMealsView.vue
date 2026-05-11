<template>
  <div class="space-y-5">
      <!-- Header -->
      <PageHeader title="Comidas" description="Gestioná el catálogo de comidas del sistema">
        <button
          @click="openCreate"
          class="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
        >
          <Plus class="w-4 h-4" />
          Nueva comida
        </button>
      </PageHeader>

      <!-- Search -->
      <div class="relative">
        <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          v-model="search"
          type="text"
          placeholder="Buscar por nombre o clasificación..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 bg-white transition-colors"
        />
      </div>

      <!-- Table card -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <!-- Loading -->
        <div v-if="loading" class="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="i in 6" :key="i" class="h-24 bg-slate-100 rounded-xl animate-pulse" />
        </div>

        <!-- Error -->
        <div v-else-if="error" class="flex flex-col items-center gap-3 py-16 text-center px-6">
          <AlertCircle class="w-8 h-8 text-red-400" />
          <p class="text-sm text-slate-500">{{ error }}</p>
          <button @click="fetchMeals" class="text-indigo-600 text-sm font-medium hover:underline">Reintentar</button>
        </div>

        <!-- Empty -->
        <div v-else-if="filtered.length === 0" class="flex flex-col items-center gap-3 py-16 text-center px-6">
          <UtensilsCrossed class="w-8 h-8 text-slate-300" />
          <p class="text-sm text-slate-500">{{ search ? 'Sin resultados para la búsqueda.' : 'No hay comidas todavía.' }}</p>
        </div>

        <!-- Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100 bg-slate-50">
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 w-16">Img</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Nombre</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 hidden md:table-cell">Clasificación</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 hidden lg:table-cell">Descripción</th>
                <th class="px-5 py-3 w-28"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr
                v-for="meal in filtered"
                :key="meal.id"
                class="hover:bg-slate-50/60 transition-colors group"
              >
                <td class="px-5 py-3">
                  <div class="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    <img
                      v-if="meal.imageUrl"
                      :src="meal.imageUrl"
                      :alt="meal.name"
                      class="w-full h-full object-cover"
                      @error="($event.target as HTMLImageElement).style.display = 'none'"
                    />
                    <div v-else class="w-full h-full flex items-center justify-center">
                      <UtensilsCrossed class="w-4 h-4 text-slate-300" />
                    </div>
                  </div>
                </td>
                <td class="px-5 py-3">
                  <span class="font-semibold text-slate-800">{{ meal.name }}</span>
                </td>
                <td class="px-5 py-3 hidden md:table-cell">
                  <span
                    v-if="meal.clasification"
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700"
                  >
                    {{ meal.clasification }}
                  </span>
                  <span v-else class="text-slate-400">—</span>
                </td>
                <td class="px-5 py-3 hidden lg:table-cell text-slate-500 max-w-xs">
                  <span class="line-clamp-1">{{ meal.description || '—' }}</span>
                </td>
                <td class="px-5 py-3">
                  <div class="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      @click="openEdit(meal)"
                      class="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                      title="Editar"
                    >
                      <Pencil class="w-4 h-4" />
                    </button>
                    <button
                      @click="confirmDelete(meal)"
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
          {{ filtered.length }} comida{{ filtered.length !== 1 ? 's' : '' }}
          <template v-if="search"> · filtrada{{ filtered.length !== 1 ? 's' : '' }}</template>
        </div>
      </div>

    <!-- Modals -->
    <MealFormModal
      v-model="showForm"
      :edit-meal="editingMeal"
      @saved="onSaved"
    />

    <ConfirmModal
      v-model="showConfirm"
      title="Eliminar comida"
      :message="`¿Querés eliminar '${deletingMeal?.name}'? Esta acción no se puede deshacer.`"
      confirm-label="Eliminar"
      :loading="deleting"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Plus, Search, Pencil, Trash2, AlertCircle, UtensilsCrossed } from 'lucide-vue-next'
import PageHeader from '../../components/shared/PageHeader.vue'
import MealFormModal from '../../components/admin/MealFormModal.vue'
import ConfirmModal from '../../components/admin/ConfirmModal.vue'
import { adminGetAllMeals, adminDeleteMeal } from '../../services/adminMealService'
import type { Meal } from '../../types/menu'
import { useToast } from '../../composables/useToast'

const toast = useToast()
const meals = ref<Meal[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const search = ref('')

const showForm = ref(false)
const editingMeal = ref<Meal | null>(null)

const showConfirm = ref(false)
const deletingMeal = ref<Meal | null>(null)
const deleting = ref(false)

const filtered = computed(() => {
  const q = search.value.toLowerCase().trim()
  if (!q) return meals.value
  return meals.value.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.clasification?.toLowerCase().includes(q) ||
      m.description?.toLowerCase().includes(q)
  )
})

async function fetchMeals() {
  loading.value = true
  error.value = null
  try {
    meals.value = await adminGetAllMeals()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingMeal.value = null
  showForm.value = true
}

function openEdit(meal: Meal) {
  editingMeal.value = meal
  showForm.value = true
}

function confirmDelete(meal: Meal) {
  deletingMeal.value = meal
  showConfirm.value = true
}

async function doDelete() {
  if (!deletingMeal.value) return
  deleting.value = true
  try {
    await adminDeleteMeal(deletingMeal.value.id)
    meals.value = meals.value.filter((m) => m.id !== deletingMeal.value!.id)
    showConfirm.value = false
    toast.success('Comida eliminada correctamente')
  } catch (e) {
    toast.error((e as Error).message)
  } finally {
    deleting.value = false
  }
}

function onSaved(meal: Meal) {
  const idx = meals.value.findIndex((m) => m.id === meal.id)
  if (idx >= 0) {
    meals.value[idx] = meal
    toast.success('Comida actualizada')
  } else {
    meals.value.unshift(meal)
    toast.success('Comida creada correctamente')
  }
}

onMounted(fetchMeals)
</script>
