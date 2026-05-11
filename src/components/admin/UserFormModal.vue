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
            <h2 class="text-base font-bold text-slate-900">
              {{ isEditing ? 'Editar usuario' : 'Nuevo usuario' }}
            </h2>
            <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-400">
              <X class="w-4 h-4" />
            </button>
          </div>

          <form @submit.prevent="onSubmit" class="px-6 py-5 space-y-4">

            <!-- firstName / name -->
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1.5">
                <label class="text-sm font-medium text-slate-700">Nombre <span class="text-red-500">*</span></label>
                <input v-model="form.firstName" type="text" placeholder="Ej: Juan" maxlength="50"
                  class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                  :class="errors.firstName ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'" />
                <p v-if="errors.firstName" class="text-xs text-red-500">{{ errors.firstName }}</p>
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-medium text-slate-700">Apellido <span class="text-red-500">*</span></label>
                <input v-model="form.name" type="text" placeholder="Ej: Pérez" maxlength="50"
                  class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                  :class="errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'" />
                <p v-if="errors.name" class="text-xs text-red-500">{{ errors.name }}</p>
              </div>
            </div>

            <!-- email -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Email <span class="text-red-500">*</span></label>
              <input v-model="form.email" type="email" placeholder="usuario@ejemplo.com"
                class="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors"
                :class="errors.email ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'" />
              <p v-if="errors.email" class="text-xs text-red-500">{{ errors.email }}</p>
            </div>

            <!-- password -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">
                Contraseña <span v-if="!isEditing" class="text-red-500">*</span>
                <span v-else class="text-xs font-normal text-slate-400 ml-1">(dejar vacío para no cambiar)</span>
              </label>
              <div class="relative">
                <input v-model="form.password" :type="showPassword ? 'text' : 'password'" placeholder="Mínimo 6 caracteres"
                  class="w-full px-3.5 py-2.5 pr-10 rounded-xl border text-sm outline-none transition-colors"
                  :class="errors.password ? 'border-red-300 bg-red-50' : 'border-slate-200 focus:border-indigo-400'" />
                <button type="button" @click="showPassword = !showPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  <Eye v-if="!showPassword" class="w-4 h-4" />
                  <EyeOff v-else class="w-4 h-4" />
                </button>
              </div>
              <p v-if="errors.password" class="text-xs text-red-500">{{ errors.password }}</p>
            </div>

            <!-- role -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Rol <span class="text-red-500">*</span></label>
              <div class="flex gap-2">
                <button type="button" @click="form.role = 'USER'"
                  class="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
                  :class="form.role === 'USER' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'">
                  Usuario
                </button>
                <button type="button" @click="form.role = 'ADMIN'"
                  class="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
                  :class="form.role === 'ADMIN' ? 'bg-violet-600 text-white border-violet-600' : 'border-slate-200 text-slate-600 hover:border-violet-400 hover:text-violet-600'">
                  Administrador
                </button>
              </div>
              <p v-if="errors.role" class="text-xs text-red-500">{{ errors.role }}</p>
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
                {{ loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear usuario' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, AlertCircle, Eye, EyeOff } from 'lucide-vue-next'
import { adminCreateUser, adminUpdateUser } from '../../services/adminUserService'
import type { UserResponseDto, Role } from '../../types/user'

interface Props {
  modelValue: boolean
  editUser?: UserResponseDto | null
}
const props = withDefaults(defineProps<Props>(), { editUser: null })
const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved', user: UserResponseDto): void
}>()

const isEditing = ref(false)
const loading = ref(false)
const serverError = ref<string | null>(null)
const showPassword = ref(false)

interface Form {
  name: string
  firstName: string
  email: string
  password: string
  role: Role
}

const form = ref<Form>({ name: '', firstName: '', email: '', password: '', role: 'USER' })
const errors = ref<Partial<Record<keyof Form, string>>>({})

watch(() => props.modelValue, (open) => {
  if (!open) return
  serverError.value = null
  errors.value = {}
  showPassword.value = false
  if (props.editUser) {
    isEditing.value = true
    const u = props.editUser
    form.value = { name: u.name, firstName: u.firstName, email: u.email, password: '', role: u.role }
  } else {
    isEditing.value = false
    form.value = { name: '', firstName: '', email: '', password: '', role: 'USER' }
  }
})

function validate(): boolean {
  errors.value = {}
  if (!form.value.firstName.trim() || form.value.firstName.trim().length < 2) errors.value.firstName = 'El nombre debe tener al menos 2 caracteres.'
  if (!form.value.name.trim() || form.value.name.trim().length < 2) errors.value.name = 'El apellido debe tener al menos 2 caracteres.'
  if (!form.value.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) errors.value.email = 'Ingresá un email válido.'
  if (!isEditing.value && !form.value.password) errors.value.password = 'La contraseña es requerida.'
  if (form.value.password && form.value.password.length < 6) errors.value.password = 'La contraseña debe tener al menos 6 caracteres.'
  return Object.keys(errors.value).length === 0
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  serverError.value = null
  try {
    let result: UserResponseDto
    if (isEditing.value && props.editUser) {
      const body: Record<string, unknown> = {
        name: form.value.name.trim(),
        firstName: form.value.firstName.trim(),
        email: form.value.email.trim(),
        role: form.value.role,
      }
      if (form.value.password) body.password = form.value.password
      result = await adminUpdateUser(props.editUser.id, body)
    } else {
      result = await adminCreateUser({
        name: form.value.name.trim(),
        firstName: form.value.firstName.trim(),
        email: form.value.email.trim(),
        password: form.value.password,
        role: form.value.role,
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

function close() { emit('update:modelValue', false) }
</script>
