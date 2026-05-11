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
              {{ isEditing ? 'Editar traslado' : 'Nuevo traslado' }}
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
                <div v-if="projectDropdownOpen" ref="projectDropdownEl" :style="projectDropdownStyle"
                  class="fixed z-[200] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                  <div class="px-3 py-2 border-b border-slate-100">
                    <input ref="projectSearchInput" v-model="projectSearch" type="text" placeholder="Buscar proyecto..."
                      class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-400" @click.stop />
                  </div>
                  <ul class="max-h-48 overflow-y-auto py-1">
                    <li v-for="p in filteredProjects" :key="p.id" @click="selectProject(p)"
                      class="px-3.5 py-2.5 hover:bg-indigo-50 cursor-pointer text-sm transition-colors"
                      :class="form.projectId === p.id ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-800'">
                      {{ p.name }}
                    </li>
                    <li v-if="filteredProjects.length === 0" class="px-3.5 py-3 text-sm text-slate-400 text-center">Sin resultados</li>
                  </ul>
                </div>
              </Teleport>
            </div>

            <!-- Origin / Destination -->
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1.5">
                <label class="text-sm font-medium text-slate-700">Origen <span class="text-red-500">*</span></label>
                <input v-model="form.origin" type="text" placeholder="Ej: Buenos Aires" maxlength="255"
                  class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                  :class="errors.origin ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'" />
                <p v-if="errors.origin" class="text-xs text-red-500">{{ errors.origin }}</p>
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-medium text-slate-700">Destino <span class="text-red-500">*</span></label>
                <input v-model="form.destination" type="text" placeholder="Ej: Mendoza" maxlength="255"
                  class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                  :class="errors.destination ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'" />
                <p v-if="errors.destination" class="text-xs text-red-500">{{ errors.destination }}</p>
              </div>
            </div>

            <!-- Date (datetime-local) -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Fecha y hora <span class="text-red-500">*</span></label>
              <input v-model="form.dateLocal" type="datetime-local"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                :class="errors.date ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'" />
              <p v-if="errors.date" class="text-xs text-red-500">{{ errors.date }}</p>
            </div>

            <!-- Type -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Tipo <span class="text-red-500">*</span></label>
              <div class="flex gap-2">
                <button v-for="opt in typeOptions" :key="opt.value" type="button" @click="form.typeTransfer = opt.value"
                  class="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
                  :class="form.typeTransfer === opt.value
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'">
                  {{ opt.label }}
                </button>
              </div>
              <p v-if="errors.typeTransfer" class="text-xs text-red-500">{{ errors.typeTransfer }}</p>
            </div>

            <!-- Active -->
            <div class="flex items-center gap-3">
              <button type="button" @click="form.active = !form.active"
                class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
                :class="form.active ? 'bg-indigo-600' : 'bg-slate-200'">
                <span class="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transform transition-transform"
                  :class="form.active ? 'translate-x-4' : 'translate-x-0.5'" />
              </button>
              <span class="text-sm text-slate-700">Traslado activo</span>
            </div>

            <!-- Server error -->
            <div v-if="serverError" class="flex items-start gap-2 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
              {{ serverError }}
            </div>

            <!-- Actions -->
            <div class="flex gap-2 pt-1">
              <button type="button" @click="close"
                class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button type="submit" :disabled="loading"
                class="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors">
                {{ loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear traslado' }}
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
import { X, AlertCircle, ChevronDown } from 'lucide-vue-next'
import { adminCreateTransfer, adminUpdateTransfer } from '../../services/adminTransferService'
import { adminGetAllProjects } from '../../services/adminProjectService'
import type { TransferResponseDto, TypeTransfer } from '../../types/transfer'
import type { ProjectResponseDto } from '../../types/admin'

interface Props {
  modelValue: boolean
  editTransfer?: TransferResponseDto | null
}
const props = withDefaults(defineProps<Props>(), { editTransfer: null })

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved', transfer: TransferResponseDto): void
}>()

// ── State ───────────────────────────────────────────────────────────

const isEditing = ref(false)
const loading = ref(false)
const serverError = ref<string | null>(null)

interface Form {
  projectId: number | null
  origin: string
  destination: string
  dateLocal: string   // value of datetime-local input
  typeTransfer: TypeTransfer | null
  active: boolean
}

const form = ref<Form>({
  projectId: null, origin: '', destination: '', dateLocal: '',
  typeTransfer: null, active: true,
})
const errors = ref<Partial<Record<keyof Form, string>>>({})

const typeOptions: { value: TypeTransfer; label: string }[] = [
  { value: 'OUTBOUND', label: 'Ida' },
  { value: 'RETURN', label: 'Vuelta' },
]

// ── Project dropdown ─────────────────────────────────────────────────

const allProjects = ref<ProjectResponseDto[]>([])
const loadingProjects = ref(false)
const projectSearch = ref('')
const projectDropdownOpen = ref(false)
const projectDropdownContainer = ref<HTMLElement | null>(null)
const projectDropdownEl = ref<HTMLElement | null>(null)
const projectSearchInput = ref<HTMLInputElement | null>(null)
const projectDropdownStyle = ref({})

const selectedProject = computed(() => allProjects.value.find((p) => p.id === form.value.projectId) ?? null)
const filteredProjects = computed(() => {
  const q = projectSearch.value.trim().toLowerCase()
  return q ? allProjects.value.filter((p) => p.name.toLowerCase().includes(q)) : allProjects.value
})

function toggleProjectDropdown() {
  if (!projectDropdownOpen.value) {
    const el = projectDropdownContainer.value
    if (el) {
      const rect = el.getBoundingClientRect()
      projectDropdownStyle.value = { top: `${rect.bottom + 4}px`, left: `${rect.left}px`, width: `${rect.width}px` }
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
}

function closeProjectDropdown(e: MouseEvent) {
  const t = e.target as Node
  if (!projectDropdownContainer.value?.contains(t) && !projectDropdownEl.value?.contains(t)) {
    projectDropdownOpen.value = false
  }
}

async function fetchProjects() {
  if (allProjects.value.length > 0) return
  loadingProjects.value = true
  try { allProjects.value = await adminGetAllProjects() } catch { /* non-blocking */ } finally { loadingProjects.value = false }
}

// ── Helpers ──────────────────────────────────────────────────────────

/** Convert ISO datetime "YYYY-MM-DDTHH:mm:ss" → datetime-local value "YYYY-MM-DDTHH:mm" */
function isoToLocal(iso: string): string {
  return iso ? iso.slice(0, 16) : ''
}

/** Convert datetime-local "YYYY-MM-DDTHH:mm" → "YYYY-MM-DDTHH:mm:ss" */
function localToIso(local: string): string {
  return local ? `${local}:00` : ''
}

// ── Lifecycle ────────────────────────────────────────────────────────

watch(() => props.modelValue, (open) => {
  if (!open) {
    projectDropdownOpen.value = false
    projectSearch.value = ''
    document.removeEventListener('mousedown', closeProjectDropdown)
    return
  }
  document.addEventListener('mousedown', closeProjectDropdown)
  serverError.value = null
  errors.value = {}
  if (props.editTransfer) {
    isEditing.value = true
    const t = props.editTransfer
    form.value = {
      projectId: t.project.id,
      origin: t.origin,
      destination: t.destination,
      dateLocal: isoToLocal(t.date),
      typeTransfer: t.typeTransfer,
      active: t.active,
    }
  } else {
    isEditing.value = false
    form.value = { projectId: null, origin: '', destination: '', dateLocal: '', typeTransfer: null, active: true }
  }
})

// ── Validation & submit ──────────────────────────────────────────────

function validate(): boolean {
  errors.value = {}
  if (!isEditing.value && !form.value.projectId) errors.value.projectId = 'Seleccioná un proyecto.'
  if (!form.value.origin.trim()) errors.value.origin = 'El origen es requerido.'
  if (!form.value.destination.trim()) errors.value.destination = 'El destino es requerido.'
  if (!form.value.dateLocal) errors.value.date = 'La fecha y hora son requeridas.'
  if (!form.value.typeTransfer) errors.value.typeTransfer = 'Seleccioná el tipo de traslado.'
  return Object.keys(errors.value).length === 0
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  serverError.value = null
  try {
    let result: TransferResponseDto
    const isoDate = localToIso(form.value.dateLocal)
    if (isEditing.value && props.editTransfer) {
      result = await adminUpdateTransfer(props.editTransfer.id, {
        origin: form.value.origin.trim(),
        destination: form.value.destination.trim(),
        date: isoDate,
        typeTransfer: form.value.typeTransfer!,
        active: form.value.active,
      })
    } else {
      result = await adminCreateTransfer({
        projectId: form.value.projectId!,
        origin: form.value.origin.trim(),
        destination: form.value.destination.trim(),
        date: isoDate,
        typeTransfer: form.value.typeTransfer!,
        active: form.value.active,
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
