<template>
  <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div class="h-8 bg-slate-200 rounded-xl w-64 animate-pulse" />
      <div class="h-48 bg-white rounded-2xl border border-slate-200 animate-pulse" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="flex flex-col items-center gap-3 py-20 text-center">
      <AlertCircle class="w-8 h-8 text-red-400" />
      <p class="text-sm text-slate-500">{{ error }}</p>
      <button @click="fetchAll" class="text-indigo-600 text-sm font-medium hover:underline">Reintentar</button>
    </div>

    <template v-else-if="project">
      <!-- Back + Actions -->
      <div class="flex items-center justify-between mb-5">
        <RouterLink
          to="/admin/projects"
          class="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          Proyectos
        </RouterLink>
        <div class="flex items-center gap-2">
          <button
            @click="showEdit = true"
            class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Pencil class="w-3.5 h-3.5" />
            Editar
          </button>
          <button
            @click="showConfirmDelete = true"
            class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 class="w-3.5 h-3.5" />
            Eliminar
          </button>
        </div>
      </div>

      <!-- Project card -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-5">
        <div class="bg-gradient-to-br from-indigo-600 to-sky-500 px-6 py-5">
          <h2 class="text-xl font-bold text-white">{{ project.name }}</h2>
          <p class="text-indigo-100 text-sm mt-1 leading-relaxed">{{ project.description }}</p>
        </div>
        <div class="px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <!-- Date -->
          <div class="flex items-center gap-2">
            <Calendar class="w-4 h-4 text-slate-400" />
            <div>
              <p class="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">Fecha</p>
              <p class="text-sm font-semibold text-slate-800">{{ formatDate(project.date) }}</p>
            </div>
          </div>
          <!-- User -->
          <div class="flex items-center gap-2">
            <User class="w-4 h-4 text-slate-400" />
            <div>
              <p class="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">Responsable</p>
              <p class="text-sm font-semibold text-slate-800">{{ project.userName }}</p>
            </div>
          </div>
          <!-- Participants -->
          <div class="flex items-center gap-2">
            <Users class="w-4 h-4 text-indigo-400" />
            <div>
              <p class="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">Participantes</p>
              <p class="text-sm font-semibold text-indigo-600">{{ project.participantsCount ?? participants.length }}</p>
            </div>
          </div>
          <!-- Menus -->
          <div class="flex items-center gap-2">
            <BookOpen class="w-4 h-4 text-orange-400" />
            <div>
              <p class="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">Menús</p>
              <p class="text-sm font-semibold text-orange-600">{{ project.menusCount ?? '—' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Participants section -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 class="font-semibold text-slate-900 flex items-center gap-2">
            <Users class="w-4 h-4 text-indigo-500" />
            Participantes
          </h3>
          <button
            @click="showAssign = true"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
          >
            <UserPlus class="w-3.5 h-3.5" />
            Agregar participante
          </button>
        </div>

        <!-- Participants loading -->
        <div v-if="participantsLoading" class="p-6 space-y-2">
          <div v-for="i in 3" :key="i" class="h-10 bg-slate-100 rounded-xl animate-pulse" />
        </div>

        <!-- Participants empty -->
        <div v-else-if="participants.length === 0" class="flex flex-col items-center gap-2 py-12 text-center">
          <Users class="w-7 h-7 text-slate-300" />
          <p class="text-sm text-slate-400">No hay participantes asignados.</p>
        </div>

        <!-- Participants table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100 bg-slate-50">
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">#</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Nombre</th>
                <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3">Email</th>
                <th class="px-5 py-3 w-12"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr
                v-for="p in participants"
                :key="p.id"
                class="hover:bg-slate-50/60 transition-colors group"
              >
                <td class="px-5 py-3 text-slate-400 text-xs">{{ p.id }}</td>
                <td class="px-5 py-3 font-medium text-slate-800">
                  {{ p.user.firstName }} {{ p.user.name }}
                </td>
                <td class="px-5 py-3 text-slate-500">{{ p.user.email }}</td>
                <td class="px-5 py-3">
                  <button
                    @click="confirmRemove(p)"
                    class="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                    title="Quitar participante"
                  >
                    <UserMinus class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Summary panels -->
      <div class="mt-5 grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ProjectMealSummaryPanel :project-id="projectId" />
        <ProjectTransferSummaryPanel :project-id="projectId" />
      </div>
    </template>

    <AssignParticipantModal
      v-model="showAssign"
      :project-id="projectId"
      :existing-participants="participants"
      @assigned="onParticipantAssigned"
    />

    <ProjectFormModal
      v-model="showEdit"
      :edit-project="project"
      @saved="onProjectSaved"
    />

    <ConfirmModal
      v-model="showConfirmDelete"
      title="Eliminar proyecto"
      :message="`¿Querés eliminar '${project?.name}'? Esta acción no se puede deshacer.`"
      confirm-label="Eliminar"
      :loading="deleting"
      @confirm="doDeleteProject"
    />

    <ConfirmModal
      v-model="showConfirmRemove"
      title="Quitar participante"
      :message="`¿Querés quitar a '${removingParticipant?.user.firstName} ${removingParticipant?.user.name}' del proyecto?`"
      confirm-label="Quitar"
      variant="warning"
      :loading="removing"
      @confirm="doRemove"
    />
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import {
  ArrowLeft, Pencil, Trash2, Calendar, User, Users, BookOpen,
  UserPlus, UserMinus, AlertCircle
} from 'lucide-vue-next'
import ProjectFormModal from '../../components/admin/ProjectFormModal.vue'
import ConfirmModal from '../../components/admin/ConfirmModal.vue'
import AssignParticipantModal from '../../components/admin/AssignParticipantModal.vue'
import ProjectMealSummaryPanel from '../../components/admin/ProjectMealSummaryPanel.vue'
import ProjectTransferSummaryPanel from '../../components/admin/ProjectTransferSummaryPanel.vue'
import {
  adminGetProjectById,
  adminDeleteProject,
  adminGetParticipants,
  adminRemoveParticipant,
} from '../../services/adminProjectService'
import type { ProjectResponseDto, ParticipantResponseDto } from '../../types/admin'
import { formatDate } from '../../utils/formatDate'

const route = useRoute()
const router = useRouter()
const projectId = Number(route.params.id)

const project = ref<ProjectResponseDto | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const participants = ref<ParticipantResponseDto[]>([])
const participantsLoading = ref(false)

const showEdit = ref(false)
const showConfirmDelete = ref(false)
const deleting = ref(false)

const showAssign = ref(false)

const showConfirmRemove = ref(false)
const removingParticipant = ref<ParticipantResponseDto | null>(null)
const removing = ref(false)

async function fetchAll() {
  loading.value = true
  error.value = null
  try {
    project.value = await adminGetProjectById(projectId)
    fetchParticipants()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

async function fetchParticipants() {
  participantsLoading.value = true
  try {
    participants.value = await adminGetParticipants(projectId)
  } catch {
    // non-blocking
  } finally {
    participantsLoading.value = false
  }
}

function onProjectSaved(updated: ProjectResponseDto) {
  project.value = updated
}

async function doDeleteProject() {
  if (!project.value) return
  deleting.value = true
  try {
    await adminDeleteProject(project.value.id)
    router.push('/admin/projects')
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    deleting.value = false
  }
}

function onParticipantAssigned(p: ParticipantResponseDto) {
  participants.value = [...participants.value, p]
}

function confirmRemove(p: ParticipantResponseDto) {
  removingParticipant.value = p
  showConfirmRemove.value = true
}

async function doRemove() {
  if (!removingParticipant.value) return
  removing.value = true
  try {
    await adminRemoveParticipant(removingParticipant.value.id)
    participants.value = participants.value.filter((p) => p.id !== removingParticipant.value!.id)
    showConfirmRemove.value = false
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    removing.value = false
  }
}

onMounted(fetchAll)
</script>
