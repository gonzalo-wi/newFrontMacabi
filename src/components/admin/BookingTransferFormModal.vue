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
            <h2 class="text-base font-bold text-slate-900">Asignar reserva de traslado</h2>
            <button @click="close" class="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-400">
              <X class="w-4 h-4" />
            </button>
          </div>

          <form @submit.prevent="onSubmit" class="px-6 py-5 space-y-4">

            <!-- Participant selector -->
            <div class="space-y-1.5" ref="participantContainer">
              <label class="text-sm font-medium text-slate-700">Participante <span class="text-red-500">*</span></label>
              <button type="button" @click="toggleParticipant"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors bg-white text-left"
                :class="errors.participantId ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-indigo-400'">
                <span :class="selectedParticipant ? 'text-slate-800' : 'text-slate-400'">
                  {{ loadingParticipants ? 'Cargando...' : selectedParticipant ? `${selectedParticipant.user.firstName} ${selectedParticipant.user.name}` : 'Seleccioná un participante' }}
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 shrink-0 transition-transform" :class="participantOpen ? 'rotate-180' : ''" />
              </button>
              <p v-if="errors.participantId" class="text-xs text-red-500">{{ errors.participantId }}</p>
              <Teleport to="body">
                <div v-if="participantOpen" ref="participantEl" :style="participantStyle"
                  class="fixed z-[200] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                  <div class="px-3 py-2 border-b border-slate-100">
                    <input ref="participantSearchInput" v-model="participantSearch" type="text" placeholder="Buscar participante..."
                      class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-400" @click.stop />
                  </div>
                  <ul class="max-h-48 overflow-y-auto py-1">
                    <li v-for="p in filteredParticipants" :key="p.id" @click="selectParticipant(p)"
                      class="flex flex-col px-3.5 py-2.5 hover:bg-indigo-50 cursor-pointer text-sm transition-colors"
                      :class="form.participantId === p.id ? 'bg-indigo-50' : ''">
                      <span class="font-medium text-slate-800">{{ p.user.firstName }} {{ p.user.name }}</span>
                      <span class="text-xs text-slate-400">{{ p.user.email }}</span>
                    </li>
                    <li v-if="filteredParticipants.length === 0" class="px-3.5 py-3 text-sm text-slate-400 text-center">Sin resultados</li>
                  </ul>
                </div>
              </Teleport>
            </div>

            <!-- Transfer selector -->
            <div class="space-y-1.5" ref="transferContainer">
              <label class="text-sm font-medium text-slate-700">Traslado <span class="text-red-500">*</span></label>
              <button type="button" @click="toggleTransfer"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors bg-white text-left"
                :class="errors.transferId ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-indigo-400'">
                <span :class="selectedTransfer ? 'text-slate-800' : 'text-slate-400'">
                  {{ loadingTransfers ? 'Cargando...' : selectedTransfer ? `${selectedTransfer.origin} → ${selectedTransfer.destination}` : 'Seleccioná un traslado' }}
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 shrink-0 transition-transform" :class="transferOpen ? 'rotate-180' : ''" />
              </button>
              <p v-if="errors.transferId" class="text-xs text-red-500">{{ errors.transferId }}</p>
              <Teleport to="body">
                <div v-if="transferOpen" ref="transferEl" :style="transferStyle"
                  class="fixed z-[200] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                  <ul class="max-h-48 overflow-y-auto py-1">
                    <li v-for="t in transfers" :key="t.id" @click="selectTransfer(t)"
                      class="px-3.5 py-2.5 hover:bg-indigo-50 cursor-pointer text-sm transition-colors"
                      :class="form.transferId === t.id ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-800'">
                      <p class="font-medium">{{ t.origin }} → {{ t.destination }}</p>
                      <p class="text-xs text-slate-400">{{ t.typeTransfer === 'OUTBOUND' ? 'Ida' : 'Vuelta' }} · {{ formatDateTime(t.date) }}</p>
                    </li>
                    <li v-if="transfers.length === 0" class="px-3.5 py-3 text-sm text-slate-400 text-center">No hay traslados para este proyecto</li>
                  </ul>
                </div>
              </Teleport>
            </div>

            <!-- Active toggle -->
            <div class="flex items-center gap-3">
              <button type="button" @click="form.active = !form.active"
                class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
                :class="form.active ? 'bg-indigo-600' : 'bg-slate-200'">
                <span class="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transform transition-transform"
                  :class="form.active ? 'translate-x-4' : 'translate-x-0.5'" />
              </button>
              <span class="text-sm text-slate-700">Reserva activa</span>
            </div>

            <!-- Server error -->
            <div v-if="serverError" class="flex items-start gap-2 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
              {{ serverError }}
            </div>

            <!-- Actions -->
            <div class="flex gap-2 pt-1">
              <button type="button" @click="close" class="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button type="submit" :disabled="loading" class="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors">
                {{ loading ? 'Guardando...' : 'Asignar reserva' }}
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
import { adminCreateBookingTransfer } from '../../services/adminBookingTransferService'
import { adminGetParticipants } from '../../services/adminProjectService'
import { adminGetTransfersByProject } from '../../services/adminTransferService'
import type { BookingTransferResponseDto } from '../../types/bookingTransfer'
import type { ParticipantResponseDto } from '../../types/admin'
import type { TransferResponseDto } from '../../types/transfer'

interface Props {
  modelValue: boolean
  projectId: number
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved', booking: BookingTransferResponseDto): void
}>()

const loading = ref(false)
const serverError = ref<string | null>(null)

interface Form { participantId: number | null; transferId: number | null; active: boolean }
const form = ref<Form>({ participantId: null, transferId: null, active: true })
const errors = ref<Partial<Record<keyof Form, string>>>({})

// ── Participants dropdown ─────────────────────────────────────────────
const participants = ref<ParticipantResponseDto[]>([])
const loadingParticipants = ref(false)
const participantSearch = ref('')
const participantOpen = ref(false)
const participantContainer = ref<HTMLElement | null>(null)
const participantEl = ref<HTMLElement | null>(null)
const participantSearchInput = ref<HTMLInputElement | null>(null)
const participantStyle = ref({})

const selectedParticipant = computed(() => participants.value.find((p) => p.id === form.value.participantId) ?? null)
const filteredParticipants = computed(() => {
  const q = participantSearch.value.trim().toLowerCase()
  return q ? participants.value.filter((p) => `${p.user.firstName} ${p.user.name} ${p.user.email}`.toLowerCase().includes(q)) : participants.value
})

function toggleParticipant() {
  if (!participantOpen.value) {
    const el = participantContainer.value
    if (el) { const r = el.getBoundingClientRect(); participantStyle.value = { top: `${r.bottom + 4}px`, left: `${r.left}px`, width: `${r.width}px` } }
    participantSearch.value = ''
    setTimeout(() => participantSearchInput.value?.focus(), 50)
  }
  participantOpen.value = !participantOpen.value
  if (participantOpen.value) transferOpen.value = false
}
function selectParticipant(p: ParticipantResponseDto) { form.value.participantId = p.id; participantOpen.value = false }

// ── Transfers dropdown ────────────────────────────────────────────────
const transfers = ref<TransferResponseDto[]>([])
const loadingTransfers = ref(false)
const transferOpen = ref(false)
const transferContainer = ref<HTMLElement | null>(null)
const transferEl = ref<HTMLElement | null>(null)
const transferStyle = ref({})

const selectedTransfer = computed(() => transfers.value.find((t) => t.id === form.value.transferId) ?? null)

function toggleTransfer() {
  if (!transferOpen.value) {
    const el = transferContainer.value
    if (el) { const r = el.getBoundingClientRect(); transferStyle.value = { top: `${r.bottom + 4}px`, left: `${r.left}px`, width: `${r.width}px` } }
  }
  transferOpen.value = !transferOpen.value
  if (transferOpen.value) participantOpen.value = false
}
function selectTransfer(t: TransferResponseDto) { form.value.transferId = t.id; transferOpen.value = false }

function formatDateTime(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function closeDropdowns(e: MouseEvent) {
  const t = e.target as Node
  if (!participantContainer.value?.contains(t) && !participantEl.value?.contains(t)) participantOpen.value = false
  if (!transferContainer.value?.contains(t) && !transferEl.value?.contains(t)) transferOpen.value = false
}

watch(() => props.modelValue, async (open) => {
  if (!open) { document.removeEventListener('mousedown', closeDropdowns); return }
  document.addEventListener('mousedown', closeDropdowns)
  serverError.value = null
  errors.value = {}
  form.value = { participantId: null, transferId: null, active: true }

  loadingParticipants.value = true
  loadingTransfers.value = true
  try {
    const [p, t] = await Promise.all([
      adminGetParticipants(props.projectId),
      adminGetTransfersByProject(props.projectId),
    ])
    participants.value = p
    transfers.value = t
  } catch { /* non-blocking */ } finally {
    loadingParticipants.value = false
    loadingTransfers.value = false
  }
})

function validate(): boolean {
  errors.value = {}
  if (!form.value.participantId) errors.value.participantId = 'Seleccioná un participante.'
  if (!form.value.transferId) errors.value.transferId = 'Seleccioná un traslado.'
  return Object.keys(errors.value).length === 0
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  serverError.value = null
  try {
    const result = await adminCreateBookingTransfer({
      participantId: form.value.participantId!,
      transferId: form.value.transferId!,
      active: form.value.active,
    })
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
