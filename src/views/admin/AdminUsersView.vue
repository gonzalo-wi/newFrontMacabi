<template>
  <div class="space-y-5">
      <!-- Header -->
      <PageHeader title="Usuarios" description="Administrá los usuarios del sistema">
        <button
          @click="openCreate"
          class="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
        >
          <Plus class="w-4 h-4" />
          Nuevo usuario
        </button>
      </PageHeader>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            v-model="emailSearch"
            type="text"
            placeholder="Buscar por nombre o email..."
            class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 bg-white transition-colors"
          />
        </div>
        <div class="flex gap-2">
          <button
            v-for="opt in [{ value: 'all', label: 'Todos' }, { value: 'ADMIN', label: 'Admins' }, { value: 'USER', label: 'Usuarios' }]"
            :key="opt.value"
            @click="roleFilter = opt.value"
            class="px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors"
            :class="roleFilter === opt.value ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 text-slate-600 hover:border-indigo-400 bg-white'"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- Table card -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div v-if="loading" class="p-8 space-y-3">
          <div v-for="i in 5" :key="i" class="h-12 bg-slate-100 rounded-xl animate-pulse" />
        </div>

        <div v-else-if="error" class="flex flex-col items-center gap-3 py-16 text-center px-6">
          <AlertCircle class="w-8 h-8 text-red-400" />
          <p class="text-sm text-slate-500">{{ error }}</p>
          <button @click="fetchUsers" class="text-indigo-600 text-sm font-medium hover:underline">Reintentar</button>
        </div>

        <div v-else-if="filtered.length === 0" class="flex flex-col items-center gap-3 py-16 text-center px-6">
          <Users class="w-8 h-8 text-slate-300" />
          <p class="text-sm text-slate-500">{{ emailSearch || roleFilter !== 'all' ? 'Sin resultados.' : 'No hay usuarios todavía.' }}</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100 bg-slate-50">
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Nombre</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 hidden sm:table-cell">Email</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Rol</th>
                <th class="px-5 py-3 w-28"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-for="u in filtered" :key="u.id" class="hover:bg-slate-50/60 transition-colors group">
                <td class="px-5 py-3.5">
                  <div>
                    <p class="font-semibold text-slate-800">{{ u.firstName }} {{ u.name }}</p>
                    <p class="text-xs text-slate-400 sm:hidden">{{ u.email }}</p>
                  </div>
                </td>
                <td class="px-5 py-3.5 text-slate-500 hidden sm:table-cell">{{ u.email }}</td>
                <td class="px-5 py-3.5">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                    :class="u.role === 'ADMIN' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-600'"
                  >
                    {{ u.role === 'ADMIN' ? 'Admin' : 'Usuario' }}
                  </span>
                </td>
                <td class="px-5 py-3.5">
                  <div class="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <button @click="openEdit(u)" class="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors" title="Editar">
                      <Pencil class="w-4 h-4" />
                    </button>
                    <button @click="confirmDelete(u)" class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Eliminar">
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="!loading && filtered.length > 0" class="px-5 py-2.5 border-t border-slate-100 text-xs text-slate-400">
          {{ filtered.length }} usuario{{ filtered.length !== 1 ? 's' : '' }}
        </div>
      </div>

    <UserFormModal v-model="showForm" :edit-user="editingUser" @saved="onSaved" />

    <ConfirmModal
      v-model="showConfirm"
      title="Eliminar usuario"
      :message="`¿Querés eliminar a '${deletingUser?.firstName} ${deletingUser?.name}'? Esta acción no se puede deshacer.`"
      confirm-label="Eliminar"
      :loading="deleting"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Plus, Search, Pencil, Trash2, AlertCircle, Users } from 'lucide-vue-next'
import PageHeader from '../../components/shared/PageHeader.vue'
import UserFormModal from '../../components/admin/UserFormModal.vue'
import ConfirmModal from '../../components/admin/ConfirmModal.vue'
import { adminGetAllUsers, adminDeleteUser } from '../../services/adminUserService'
import type { UserResponseDto } from '../../types/user'
import { useToast } from '../../composables/useToast'

const toast = useToast()
const users = ref<UserResponseDto[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const emailSearch = ref('')
const roleFilter = ref('all')

const showForm = ref(false)
const editingUser = ref<UserResponseDto | null>(null)
const showConfirm = ref(false)
const deletingUser = ref<UserResponseDto | null>(null)
const deleting = ref(false)

const filtered = computed(() =>
  users.value.filter((u) => {
    const matchRole = roleFilter.value === 'all' || u.role === roleFilter.value
    const q = emailSearch.value.toLowerCase().trim()
    const matchSearch = !q ||
      u.email.toLowerCase().includes(q) ||
      u.name.toLowerCase().includes(q) ||
      u.firstName.toLowerCase().includes(q)
    return matchRole && matchSearch
  })
)

async function fetchUsers() {
  loading.value = true
  error.value = null
  try {
    users.value = await adminGetAllUsers()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function openCreate() { editingUser.value = null; showForm.value = true }
function openEdit(u: UserResponseDto) { editingUser.value = u; showForm.value = true }
function confirmDelete(u: UserResponseDto) { deletingUser.value = u; showConfirm.value = true }

async function doDelete() {
  if (!deletingUser.value) return
  deleting.value = true
  try {
    await adminDeleteUser(deletingUser.value.id)
    users.value = users.value.filter((u) => u.id !== deletingUser.value!.id)
    showConfirm.value = false
    toast.success('Usuario eliminado correctamente')
  } catch (e) {
    toast.error((e as Error).message)
  } finally {
    deleting.value = false
  }
}

function onSaved(user: UserResponseDto) {
  const idx = users.value.findIndex((u) => u.id === user.id)
  if (idx >= 0) {
    users.value[idx] = user
    toast.success('Usuario actualizado')
  } else {
    users.value.unshift(user)
    toast.success('Usuario creado correctamente')
  }
}

onMounted(fetchUsers)
</script>
