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

        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 class="text-base font-bold text-slate-900">
              {{ isEditing ? 'Editar proyecto' : 'Nuevo proyecto' }}
            </h2>
            <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-400">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Form -->
          <form @submit.prevent="onSubmit" class="px-6 py-5 space-y-4">
            <!-- Name -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Nombre <span class="text-red-500">*</span></label>
              <input
                v-model="form.name"
                type="text"
                placeholder="Nombre del proyecto"
                maxlength="100"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                :class="errors.name ? 'border-red-300 bg-red-50 focus:border-red-400' : 'border-slate-200 focus:border-indigo-400'"
              />
              <p v-if="errors.name" class="text-xs text-red-500">{{ errors.name }}</p>
            </div>

            <!-- Description -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Descripción</label>
              <textarea
                v-model="form.description"
                placeholder="Descripción opcional"
                rows="3"
                maxlength="1000"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none transition-colors focus:border-indigo-400 resize-none"
              />
              <p class="text-xs text-slate-400 text-right">{{ form.description?.length ?? 0 }}/1000</p>
            </div>

            <!-- Date -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Fecha <span class="text-red-500">*</span></label>
              <input
                v-model="form.date"
                type="date"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                :class="errors.date ? 'border-red-300 bg-red-50 focus:border-red-400' : 'border-slate-200 focus:border-indigo-400'"
              />
              <p v-if="errors.date" class="text-xs text-red-500">{{ errors.date }}</p>
            </div>

            <!-- UserId (solo en creación) -->
            <div v-if="!isEditing" class="space-y-1.5" ref="userDropdownContainer">
              <label class="text-sm font-medium text-slate-700">Responsable <span class="text-red-500">*</span></label>
              <!-- Custom dropdown -->
              <button
                type="button"
                @click="toggleUserDropdown"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors bg-white text-left"
                :class="errors.userId ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-indigo-400'"
              >
                <span :class="selectedUser ? 'text-slate-800' : 'text-slate-400'">
                  {{ loadingUsers ? 'Cargando usuarios...' : selectedUser ? `${selectedUser.firstName} ${selectedUser.name}` : 'Seleccioná un responsable' }}
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 shrink-0 transition-transform" :class="userDropdownOpen ? 'rotate-180' : ''" />
              </button>
              <p v-if="errors.userId" class="text-xs text-red-500">{{ errors.userId }}</p>

              <!-- Teleported dropdown list -->
              <Teleport to="body">
                <div
                  v-if="userDropdownOpen"
                  ref="userDropdownEl"
                  :style="dropdownStyle"
                  class="fixed z-[200] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden"
                >
                  <!-- Search input -->
                  <div class="px-3 py-2 border-b border-slate-100">
                    <input
                      ref="userSearchInput"
                      v-model="userSearch"
                      type="text"
                      placeholder="Buscar por nombre..."
                      class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-400 transition-colors"
                      @click.stop
                    />
                  </div>
                  <ul class="max-h-48 overflow-y-auto py-1">
                    <li
                      v-for="u in filteredUsers"
                      :key="u.id"
                      @click="selectUser(u)"
                      class="flex flex-col px-3.5 py-2.5 hover:bg-indigo-50 cursor-pointer transition-colors"
                      :class="form.userId === u.id ? 'bg-indigo-50' : ''"
                    >
                      <span class="font-medium text-sm text-slate-800">{{ u.firstName }} {{ u.name }}</span>
                      <span class="text-xs text-slate-400">{{ u.email }}</span>
                    </li>
                    <li v-if="filteredUsers.length === 0" class="px-3.5 py-3 text-sm text-slate-400 text-center">
                      Sin resultados
                    </li>
                  </ul>
                </div>
              </Teleport>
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
                {{ loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear proyecto' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { X, AlertCircle, ChevronDown } from 'lucide-vue-next'
import { adminCreateProject, adminUpdateProject, getAdminUsers } from '../../services/adminProjectService'
import type { ProjectResponseDto, AdminUser } from '../../types/admin'

interface Props {
  modelValue: boolean
  editProject?: ProjectResponseDto | null
}

const props = withDefaults(defineProps<Props>(), { editProject: null })

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved', project: ProjectResponseDto): void
}>()

const isEditing = ref(false)
const loading = ref(false)
const serverError = ref<string | null>(null)
const adminUsers = ref<AdminUser[]>([])
const loadingUsers = ref(false)

// Custom user dropdown
const userDropdownOpen = ref(false)
const userDropdownContainer = ref<HTMLElement | null>(null)
const userDropdownEl = ref<HTMLElement | null>(null)
const userSearchInput = ref<HTMLInputElement | null>(null)
const userSearch = ref('')
const dropdownStyle = ref({})

const selectedUser = computed(() =>
  adminUsers.value.find((u) => u.id === form.value.userId) ?? null
)

const filteredUsers = computed(() => {
  const q = userSearch.value.trim().toLowerCase()
  if (!q) return adminUsers.value
  return adminUsers.value.filter((u) =>
    `${u.firstName} ${u.name} ${u.email}`.toLowerCase().includes(q)
  )
})

function toggleUserDropdown() {
  if (!userDropdownOpen.value) {
    const el = userDropdownContainer.value
    if (el) {
      const rect = el.getBoundingClientRect()
      dropdownStyle.value = {
        top: `${rect.bottom + 4}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
      }
    }
    userSearch.value = ''
    fetchAdminUsers()
    // focus the search input after the dropdown renders
    setTimeout(() => userSearchInput.value?.focus(), 50)
  }
  userDropdownOpen.value = !userDropdownOpen.value
}

function selectUser(u: AdminUser) {
  form.value.userId = u.id
  userDropdownOpen.value = false
  userSearch.value = ''
}

function closeUserDropdown(e: MouseEvent) {
  const target = e.target as Node
  const insideButton = userDropdownContainer.value?.contains(target)
  const insideList = userDropdownEl.value?.contains(target)
  if (!insideButton && !insideList) {
    userDropdownOpen.value = false
  }
}

async function fetchAdminUsers() {
  if (adminUsers.value.length > 0) return
  loadingUsers.value = true
  try {
    adminUsers.value = await getAdminUsers()
  } catch {
    // non-blocking
  } finally {
    loadingUsers.value = false
  }
}

interface Form {
  name: string
  description: string
  date: string
  userId: number | null
}

const form = ref<Form>({ name: '', description: '', date: '', userId: null })
const errors = ref<Partial<Record<keyof Form, string>>>({})

watch(() => props.modelValue, (open) => {
  if (!open) {
    userDropdownOpen.value = false
    userSearch.value = ''
    document.removeEventListener('mousedown', closeUserDropdown)
    return
  }
  document.addEventListener('mousedown', closeUserDropdown)
  serverError.value = null
  errors.value = {}
  if (!isEditing.value) fetchAdminUsers()
  if (props.editProject) {
    isEditing.value = true
    form.value = {
      name: props.editProject.name,
      description: props.editProject.description ?? '',
      date: props.editProject.date,
      userId: props.editProject.userId,
    }
  } else {
    isEditing.value = false
    form.value = { name: '', description: '', date: '', userId: null }
  }
})

function validate(): boolean {
  errors.value = {}
  if (!form.value.name || form.value.name.trim().length < 3) {
    errors.value.name = 'El nombre debe tener al menos 3 caracteres.'
  }
  if (!form.value.date) {
    errors.value.date = 'La fecha es requerida.'
  }
  if (!isEditing.value && !form.value.userId) {
    errors.value.userId = 'El ID de usuario es requerido.'
  }
  return Object.keys(errors.value).length === 0
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  serverError.value = null
  try {
    let result: ProjectResponseDto
    if (isEditing.value && props.editProject) {
      result = await adminUpdateProject(props.editProject.id, {
        name: form.value.name.trim(),
        description: form.value.description.trim() || undefined,
        date: form.value.date,
      })
    } else {
      result = await adminCreateProject({
        name: form.value.name.trim(),
        description: form.value.description.trim() || undefined,
        date: form.value.date,
        userId: form.value.userId!,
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
