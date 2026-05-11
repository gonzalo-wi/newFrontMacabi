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

        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h2 class="text-base font-bold text-slate-900">Agregar participante</h2>
              <p class="text-xs text-slate-400 mt-0.5">Seleccioná un usuario existente para asignar al proyecto</p>
            </div>
            <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-400">
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="px-6 py-5 space-y-4">
            <!-- Loading users -->
            <div v-if="loadingUsers" class="space-y-2">
              <div v-for="i in 4" :key="i" class="h-12 bg-slate-100 rounded-xl animate-pulse" />
            </div>

            <!-- Error loading -->
            <div v-else-if="loadError" class="flex items-center gap-2 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle class="w-4 h-4 shrink-0" />
              {{ loadError }}
            </div>

            <template v-else>
              <!-- Search -->
              <div class="relative">
                <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  v-model="search"
                  type="text"
                  placeholder="Buscar por nombre o email..."
                  class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 transition-colors"
                />
              </div>

              <!-- User list -->
              <div class="max-h-64 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                <div v-if="available.length === 0" class="flex flex-col items-center gap-2 py-8 text-center px-4">
                  <Users class="w-6 h-6 text-slate-300" />
                  <p class="text-sm text-slate-400">
                    {{ search ? 'Sin resultados.' : 'Todos los usuarios ya son participantes del proyecto.' }}
                  </p>
                </div>

                <button
                  v-for="u in available"
                  :key="u.id"
                  type="button"
                  @click="selectedUserId = u.id"
                  class="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors"
                  :class="selectedUserId === u.id ? 'bg-indigo-50' : 'hover:bg-slate-50'"
                >
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    :class="selectedUserId === u.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'"
                  >
                    {{ u.firstName[0] }}{{ u.name[0] }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-slate-800 truncate">{{ u.firstName }} {{ u.name }}</p>
                    <p class="text-xs text-slate-400 truncate">{{ u.email }}</p>
                  </div>
                  <span
                    class="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0"
                    :class="u.role === 'ADMIN' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-500'"
                  >
                    {{ u.role === 'ADMIN' ? 'Admin' : 'Usuario' }}
                  </span>
                  <div
                    class="w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center"
                    :class="selectedUserId === u.id ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'"
                  >
                    <div v-if="selectedUserId === u.id" class="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                </button>
              </div>

              <!-- No users selected hint -->
              <p v-if="submitError" class="text-xs text-red-500 flex items-center gap-1.5">
                <AlertCircle class="w-3.5 h-3.5 shrink-0" />
                {{ submitError }}
              </p>

              <!-- Link to create new user -->
              <p class="text-xs text-slate-400 text-center">
                ¿El usuario no existe aún?
                <RouterLink to="/admin/users" @click="close" class="text-indigo-600 hover:underline font-medium">
                  Crealo desde Usuarios
                </RouterLink>
              </p>

              <!-- Actions -->
              <div class="flex gap-2">
                <button type="button" @click="close"
                  class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                  Cancelar
                </button>
                <button type="button" @click="onAssign" :disabled="saving || !selectedUserId"
                  class="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors">
                  {{ saving ? 'Asignando...' : 'Asignar al proyecto' }}
                </button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { X, AlertCircle, Search, Users } from 'lucide-vue-next'
import { adminGetAllUsers } from '../../services/adminUserService'
import { adminAssignParticipant } from '../../services/adminProjectService'
import type { UserResponseDto } from '../../types/user'
import type { ParticipantResponseDto } from '../../types/admin'

interface Props {
  modelValue: boolean
  projectId: number
  existingParticipants: ParticipantResponseDto[]
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'assigned', participant: ParticipantResponseDto): void
}>()

const allUsers = ref<UserResponseDto[]>([])
const loadingUsers = ref(false)
const loadError = ref<string | null>(null)
const search = ref('')
const selectedUserId = ref<number | null>(null)
const saving = ref(false)
const submitError = ref<string | null>(null)

const available = computed(() => {
  const existingIds = new Set(props.existingParticipants.map((p) => p.user.id))
  const q = search.value.toLowerCase().trim()
  return allUsers.value.filter((u) => {
    if (existingIds.has(u.id)) return false
    if (!q) return true
    return (
      u.firstName.toLowerCase().includes(q) ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    )
  })
})

watch(() => props.modelValue, async (open) => {
  if (!open) return
  search.value = ''
  selectedUserId.value = null
  submitError.value = null
  loadError.value = null
  loadingUsers.value = true
  try {
    allUsers.value = await adminGetAllUsers()
  } catch (e) {
    loadError.value = (e as Error).message
  } finally {
    loadingUsers.value = false
  }
})

async function onAssign() {
  if (!selectedUserId.value) {
    submitError.value = 'Seleccioná un usuario para asignar.'
    return
  }
  submitError.value = null
  saving.value = true
  try {
    const result = await adminAssignParticipant(props.projectId, selectedUserId.value)
    emit('assigned', result)
    close()
  } catch (e) {
    submitError.value = (e as Error).message
  } finally {
    saving.value = false
  }
}

function close() { emit('update:modelValue', false) }
</script>
