<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="close" />

        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
            <h2 class="text-base font-bold text-slate-900">
              {{ isEditing ? 'Editar menú' : 'Nuevo menú' }}
            </h2>
            <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-400">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Form -->
          <form @submit.prevent="onSubmit" class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <!-- Project selector (solo en creación) -->
            <div v-if="!isEditing" class="space-y-1.5" ref="projectDropdownContainer">
              <label class="text-sm font-medium text-slate-700">Proyecto <span class="text-red-500">*</span></label>
              <button
                type="button"
                @click="toggleProjectDropdown"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors bg-white text-left"
                :class="errors.projectId ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-indigo-400'"
              >
                <span :class="selectedProject ? 'text-slate-800' : 'text-slate-400'">
                  {{ loadingProjects ? 'Cargando...' : selectedProject ? selectedProject.name : 'Seleccioná un proyecto' }}
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 shrink-0 transition-transform" :class="projectDropdownOpen ? 'rotate-180' : ''" />
              </button>
              <p v-if="errors.projectId" class="text-xs text-red-500">{{ errors.projectId }}</p>

              <Teleport to="body">
                <div
                  v-if="projectDropdownOpen"
                  ref="projectDropdownEl"
                  :style="projectDropdownStyle"
                  class="fixed z-[200] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden"
                >
                  <div class="px-3 py-2 border-b border-slate-100">
                    <input
                      ref="projectSearchInput"
                      v-model="projectSearch"
                      type="text"
                      placeholder="Buscar proyecto..."
                      class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-400 transition-colors"
                      @click.stop
                    />
                  </div>
                  <ul class="max-h-48 overflow-y-auto py-1">
                    <li
                      v-for="p in filteredProjects"
                      :key="p.id"
                      @click="selectProject(p)"
                      class="px-3.5 py-2.5 hover:bg-indigo-50 cursor-pointer transition-colors text-sm"
                      :class="form.projectId === p.id ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-800'"
                    >
                      {{ p.name }}
                    </li>
                    <li v-if="filteredProjects.length === 0" class="px-3.5 py-3 text-sm text-slate-400 text-center">Sin resultados</li>
                  </ul>
                </div>
              </Teleport>
            </div>

            <!-- Date -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Fecha <span class="text-red-500">*</span></label>
              <input
                v-model="form.date"
                type="date"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                :class="errors.date ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'"
              />
              <p v-if="errors.date" class="text-xs text-red-500">{{ errors.date }}</p>
            </div>

            <!-- Type -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Tipo <span class="text-red-500">*</span></label>
              <div class="flex gap-2">
                <button
                  v-for="opt in typeOptions"
                  :key="opt.value"
                  type="button"
                  @click="form.typeMenu = opt.value"
                  class="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
                  :class="form.typeMenu === opt.value
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'"
                >
                  {{ opt.label }}
                </button>
              </div>
              <p v-if="errors.typeMenu" class="text-xs text-red-500">{{ errors.typeMenu }}</p>
            </div>

            <!-- Active (solo en edición) -->
            <div v-if="isEditing" class="flex items-center gap-3">
              <button
                type="button"
                @click="form.active = !form.active"
                class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
                :class="form.active ? 'bg-indigo-600' : 'bg-slate-200'"
              >
                <span
                  class="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transform transition-transform"
                  :class="form.active ? 'translate-x-4' : 'translate-x-0.5'"
                />
              </button>
              <span class="text-sm text-slate-700">Menú activo</span>
            </div>

            <!-- Meal selector -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-sm font-medium text-slate-700">
                  Comidas <span class="text-red-500">*</span>
                  <span class="ml-1.5 text-xs font-normal text-slate-400">(seleccioná al menos 1)</span>
                </label>
                <span v-if="form.mealIds.length > 0" class="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  {{ form.mealIds.length }} seleccionada{{ form.mealIds.length !== 1 ? 's' : '' }}
                </span>
              </div>

              <!-- Meal search -->
              <div class="relative">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input
                  v-model="mealSearch"
                  type="text"
                  placeholder="Buscar comidas..."
                  class="w-full pl-8.5 pr-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 transition-colors pl-9"
                />
              </div>

              <div
                class="border rounded-xl overflow-hidden"
                :class="errors.mealIds ? 'border-red-300' : 'border-slate-200'"
              >
                <!-- Loading meals -->
                <div v-if="loadingMeals" class="py-8 flex items-center justify-center gap-2 text-sm text-slate-400">
                  <Loader2 class="w-4 h-4 animate-spin" />
                  Cargando comidas...
                </div>

                <!-- Empty meals list -->
                <div v-else-if="filteredMeals.length === 0" class="py-6 text-center text-sm text-slate-400">
                  {{ mealSearch ? 'Sin resultados.' : 'No hay comidas disponibles.' }}
                </div>

                <!-- Checkboxes -->
                <ul v-else class="max-h-52 overflow-y-auto divide-y divide-slate-50">
                  <li
                    v-for="meal in filteredMeals"
                    :key="meal.id"
                    @click="toggleMeal(meal.id)"
                    class="flex items-center gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50 transition-colors select-none"
                    :class="isMealSelected(meal.id) ? 'bg-indigo-50/50' : ''"
                  >
                    <!-- Checkbox -->
                    <div
                      class="w-4 h-4 shrink-0 rounded border-2 flex items-center justify-center transition-colors"
                      :class="isMealSelected(meal.id) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'"
                    >
                      <Check v-if="isMealSelected(meal.id)" class="w-2.5 h-2.5 text-white" />
                    </div>

                    <!-- Thumbnail -->
                    <div class="w-8 h-8 shrink-0 rounded-lg overflow-hidden bg-slate-100">
                      <img
                        v-if="meal.imageUrl"
                        :src="meal.imageUrl"
                        :alt="meal.name"
                        class="w-full h-full object-cover"
                        @error="($event.target as HTMLImageElement).style.display = 'none'"
                      />
                    </div>

                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-slate-800 truncate">{{ meal.name }}</p>
                      <p v-if="meal.clasification" class="text-xs text-slate-400">{{ meal.clasification }}</p>
                    </div>
                  </li>
                </ul>
              </div>

              <p v-if="errors.mealIds" class="text-xs text-red-500">{{ errors.mealIds }}</p>
            </div>

            <!-- Server error -->
            <div v-if="serverError" class="flex items-start gap-2 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
              {{ serverError }}
            </div>

            <!-- Actions -->
            <div class="flex gap-2 pt-1">
              <button
                type="button"
                @click="close"
                class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                :disabled="loading"
                class="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {{ loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear menú' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { X, AlertCircle, ChevronDown, Search, Check, Loader2 } from 'lucide-vue-next'
import { adminCreateMenu, adminUpdateMenu } from '../../services/adminMenuService'
import { adminGetAllMeals } from '../../services/adminMealService'
import { adminGetAllProjects } from '../../services/adminProjectService'
import type { Menu, Meal, TypeMenu } from '../../types/menu'
import type { ProjectResponseDto } from '../../types/admin'

interface Props {
  modelValue: boolean
  editMenu?: Menu | null
}

const props = withDefaults(defineProps<Props>(), { editMenu: null })

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved', menu: Menu): void
}>()

// ── State ───────────────────────────────────────────────────────────

const isEditing = ref(false)
const loading = ref(false)
const serverError = ref<string | null>(null)

interface Form {
  projectId: number | null
  date: string
  typeMenu: TypeMenu | null
  active: boolean
  mealIds: number[]
}

const form = ref<Form>({ projectId: null, date: '', typeMenu: null, active: true, mealIds: [] })
const errors = ref<Partial<Record<keyof Form, string>>>({})

const typeOptions: { value: TypeMenu; label: string }[] = [
  { value: 'LUNCH', label: 'Almuerzo' },
  { value: 'DINNER', label: 'Cena' },
]

// ── Meals multi-select ───────────────────────────────────────────────

const allMeals = ref<Meal[]>([])
const loadingMeals = ref(false)
const mealSearch = ref('')

const filteredMeals = computed(() => {
  const q = mealSearch.value.trim().toLowerCase()
  if (!q) return allMeals.value
  return allMeals.value.filter(
    (m) => m.name.toLowerCase().includes(q) || m.clasification?.toLowerCase().includes(q)
  )
})

function isMealSelected(id: number): boolean {
  return form.value.mealIds.includes(id)
}

function toggleMeal(id: number) {
  if (isMealSelected(id)) {
    form.value.mealIds = form.value.mealIds.filter((x) => x !== id)
  } else {
    form.value.mealIds = [...form.value.mealIds, id]
  }
}

async function fetchMeals() {
  if (allMeals.value.length > 0) return
  loadingMeals.value = true
  try {
    allMeals.value = await adminGetAllMeals()
  } catch {
    // non-blocking
  } finally {
    loadingMeals.value = false
  }
}

// ── Project dropdown ─────────────────────────────────────────────────

const allProjects = ref<ProjectResponseDto[]>([])
const loadingProjects = ref(false)
const projectSearch = ref('')
const projectDropdownOpen = ref(false)
const projectDropdownContainer = ref<HTMLElement | null>(null)
const projectDropdownEl = ref<HTMLElement | null>(null)
const projectSearchInput = ref<HTMLInputElement | null>(null)
const projectDropdownStyle = ref({})

const selectedProject = computed(() =>
  allProjects.value.find((p) => p.id === form.value.projectId) ?? null
)

const filteredProjects = computed(() => {
  const q = projectSearch.value.trim().toLowerCase()
  if (!q) return allProjects.value
  return allProjects.value.filter((p) => p.name.toLowerCase().includes(q))
})

function toggleProjectDropdown() {
  if (!projectDropdownOpen.value) {
    const el = projectDropdownContainer.value
    if (el) {
      const rect = el.getBoundingClientRect()
      projectDropdownStyle.value = {
        top: `${rect.bottom + 4}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
      }
    }
    projectSearch.value = ''
    fetchProjects()
    setTimeout(() => projectSearchInput.value?.focus(), 50)
  }
  projectDropdownOpen.value = !projectDropdownOpen.value
}

function selectProject(p: ProjectResponseDto) {
  form.value.projectId = p.id
  projectDropdownOpen.value = false
  projectSearch.value = ''
}

function closeProjectDropdown(e: MouseEvent) {
  const target = e.target as Node
  if (!projectDropdownContainer.value?.contains(target) && !projectDropdownEl.value?.contains(target)) {
    projectDropdownOpen.value = false
  }
}

async function fetchProjects() {
  if (allProjects.value.length > 0) return
  loadingProjects.value = true
  try {
    allProjects.value = await adminGetAllProjects()
  } catch {
    // non-blocking
  } finally {
    loadingProjects.value = false
  }
}

// ── Lifecycle ────────────────────────────────────────────────────────

watch(() => props.modelValue, (open) => {
  if (!open) {
    projectDropdownOpen.value = false
    projectSearch.value = ''
    mealSearch.value = ''
    document.removeEventListener('mousedown', closeProjectDropdown)
    return
  }
  document.addEventListener('mousedown', closeProjectDropdown)
  serverError.value = null
  errors.value = {}
  fetchMeals()

  if (props.editMenu) {
    isEditing.value = true
    form.value = {
      projectId: props.editMenu.projectId,
      date: props.editMenu.date,
      typeMenu: props.editMenu.typeMenu,
      active: props.editMenu.active,
      mealIds: props.editMenu.meals.map((m) => m.id),
    }
  } else {
    isEditing.value = false
    form.value = { projectId: null, date: '', typeMenu: null, active: true, mealIds: [] }
  }
})

// ── Validation & submit ──────────────────────────────────────────────

function validate(): boolean {
  errors.value = {}
  if (!isEditing.value && !form.value.projectId) {
    errors.value.projectId = 'Seleccioná un proyecto.'
  }
  if (!form.value.date) {
    errors.value.date = 'La fecha es requerida.'
  }
  if (!form.value.typeMenu) {
    errors.value.typeMenu = 'Seleccioná el tipo de menú.'
  }
  if (form.value.mealIds.length === 0) {
    errors.value.mealIds = 'Seleccioná al menos una comida.'
  }
  return Object.keys(errors.value).length === 0
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  serverError.value = null
  try {
    let result: Menu
    if (isEditing.value && props.editMenu) {
      result = await adminUpdateMenu(props.editMenu.id, {
        date: form.value.date,
        typeMenu: form.value.typeMenu!,
        active: form.value.active,
        mealIds: form.value.mealIds,
      })
    } else {
      result = await adminCreateMenu({
        projectId: form.value.projectId!,
        date: form.value.date,
        typeMenu: form.value.typeMenu!,
        mealIds: form.value.mealIds,
      })
    }
    emit('saved', result)
    close()
  } catch (e) {
    serverError.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function close() {
  emit('update:modelValue', false)
}
</script>
