<template>
  <div class="space-y-5">
      <!-- Page header -->
      <PageHeader title="Proyectos" description="Gestioná todos los proyectos de Macabi">
        <button
          @click="openCreate"
          class="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
        >
          <Plus class="w-4 h-4" />
          Nuevo proyecto
        </button>
      </PageHeader>

      <!-- Search -->
      <div class="relative">
        <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          v-model="search"
          type="text"
          placeholder="Buscar por nombre, descripción o responsable..."
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 bg-white transition-colors"
        />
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
          <button @click="fetchProjects" class="text-indigo-600 text-sm font-medium hover:underline">Reintentar</button>
        </div>

        <!-- Empty -->
        <div v-else-if="filtered.length === 0" class="flex flex-col items-center gap-3 py-16 text-center px-6">
          <FolderKanban class="w-8 h-8 text-slate-300" />
          <p class="text-sm text-slate-500">{{ search ? 'Sin resultados para la búsqueda.' : 'No hay proyectos todavía.' }}</p>
        </div>

        <!-- Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100 bg-slate-50">
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Nombre</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 hidden md:table-cell">Descripción</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Fecha</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 hidden lg:table-cell">Responsable</th>
                <th class="px-5 py-3 w-36"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr
                v-for="project in filtered"
                :key="project.id"
                class="hover:bg-indigo-50/40 transition-colors group cursor-pointer"
                @click="$router.push(`/admin/projects/${project.id}`)"
              >
                <td class="px-5 py-3.5">
                  <span class="font-semibold text-slate-800 line-clamp-1">{{ project.name }}</span>
                </td>
                <td class="px-5 py-3.5 hidden md:table-cell text-slate-500 max-w-xs">
                  <span class="line-clamp-1">{{ project.description || '—' }}</span>
                </td>
                <td class="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                  {{ formatDate(project.date) }}
                </td>
                <td class="px-5 py-3.5 hidden lg:table-cell text-slate-500">
                  {{ project.userName }}
                </td>
                <td class="px-5 py-3.5" @click.stop>
                  <div class="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      @click="openEdit(project)"
                      class="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                      title="Editar"
                    >
                      <Pencil class="w-4 h-4" />
                    </button>
                    <button
                      @click="confirmDelete(project)"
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
          {{ filtered.length }} proyecto{{ filtered.length !== 1 ? 's' : '' }}
          <template v-if="search"> · filtrado{{ filtered.length !== 1 ? 's' : '' }}</template>
        </div>
      </div>

    <!-- Modals -->
    <ProjectFormModal
      v-model="showForm"
      :edit-project="editingProject"
      @saved="onSaved"
    />

    <ConfirmModal
      v-model="showConfirm"
      title="Eliminar proyecto"
      :message="`¿Querés eliminar '${deletingProject?.name}'? Esta acción no se puede deshacer.`"
      confirm-label="Eliminar"
      :loading="deleting"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Search, Pencil, Trash2, AlertCircle, FolderKanban } from 'lucide-vue-next'
import PageHeader from '../../components/shared/PageHeader.vue'
import ProjectFormModal from '../../components/admin/ProjectFormModal.vue'
import ConfirmModal from '../../components/admin/ConfirmModal.vue'
import { adminGetAllProjects, adminDeleteProject } from '../../services/adminProjectService'
import type { ProjectResponseDto } from '../../types/admin'
import type { Project } from '../../types/project'
import { formatDate } from '../../utils/formatDate'
import { useToast } from '../../composables/useToast'

const toast = useToast()
const projects = ref<Project[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const search = ref('')

const showForm = ref(false)
const editingProject = ref<ProjectResponseDto | null>(null)

const showConfirm = ref(false)
const deletingProject = ref<Project | null>(null)
const deleting = ref(false)

const filtered = computed(() => {
  const q = search.value.toLowerCase().trim()
  if (!q) return projects.value
  return projects.value.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.userName?.toLowerCase().includes(q)
  )
})

async function fetchProjects() {
  loading.value = true
  error.value = null
  try {
    projects.value = await adminGetAllProjects()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingProject.value = null
  showForm.value = true
}

function openEdit(project: Project) {
  editingProject.value = project as unknown as ProjectResponseDto
  showForm.value = true
}

function confirmDelete(project: Project) {
  deletingProject.value = project
  showConfirm.value = true
}

async function doDelete() {
  if (!deletingProject.value) return
  deleting.value = true
  try {
    await adminDeleteProject(deletingProject.value.id)
    projects.value = projects.value.filter((p) => p.id !== deletingProject.value!.id)
    showConfirm.value = false
    toast.success('Proyecto eliminado correctamente')
  } catch (e) {
    toast.error((e as Error).message)
  } finally {
    deleting.value = false
  }
}

function onSaved(project: ProjectResponseDto) {
  const idx = projects.value.findIndex((p) => p.id === project.id)
  if (idx >= 0) {
    projects.value[idx] = project as unknown as Project
    toast.success('Proyecto actualizado')
  } else {
    projects.value = [project as unknown as Project, ...projects.value]
    toast.success('Proyecto creado correctamente')
  }
}

onMounted(fetchProjects)
</script>
