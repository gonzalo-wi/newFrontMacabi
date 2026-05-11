<template>
  <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
    <!-- Panel header -->
    <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100">
      <div class="flex items-center gap-2">
        <Bus class="w-4 h-4 text-indigo-500" />
        <h3 class="font-semibold text-slate-800 text-sm">Logística de traslados</h3>
      </div>
      <div class="flex gap-1.5">
        <button v-for="opt in [{ value: '', label: 'Todos' }, { value: 'OUTBOUND', label: 'Ida' }, { value: 'RETURN', label: 'Vuelta' }]"
          :key="opt.value" @click="typeFilter = opt.value"
          class="px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors"
          :class="typeFilter === opt.value ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 text-slate-600 hover:border-indigo-400 bg-white'">
          {{ opt.label }}
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="p-5 space-y-2.5">
      <div v-for="i in 3" :key="i" class="h-20 bg-slate-100 rounded-xl animate-pulse" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="flex flex-col items-center gap-2 py-10 text-center px-6">
      <AlertCircle class="w-6 h-6 text-red-400" />
      <p class="text-sm text-slate-500">{{ error }}</p>
      <button @click="fetchData" class="text-indigo-600 text-sm font-medium hover:underline">Reintentar</button>
    </div>

    <!-- Empty -->
    <div v-else-if="grouped.length === 0" class="flex flex-col items-center gap-2 py-10 text-center px-6">
      <Bus class="w-6 h-6 text-slate-300" />
      <p class="text-sm text-slate-400">Sin reservas de traslado activas{{ typeFilter ? ' para este tipo' : '' }}.</p>
    </div>

    <!-- Transfer cards -->
    <div v-else class="divide-y divide-slate-100">
      <div v-for="group in grouped" :key="group.transfer.id" class="px-5 py-4 space-y-2">
        <div class="flex items-start gap-3">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-semibold text-slate-800 text-sm">{{ group.transfer.origin }} → {{ group.transfer.destination }}</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                :class="group.transfer.typeTransfer === 'OUTBOUND' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'">
                {{ group.transfer.typeTransfer === 'OUTBOUND' ? 'Ida' : 'Vuelta' }}
              </span>
            </div>
            <p class="text-xs text-slate-500 mt-0.5">{{ formatDateTime(group.transfer.date) }}</p>
          </div>

          <div class="flex items-center gap-4 shrink-0 text-center">
            <div class="flex flex-col items-center">
              <span class="text-lg font-bold text-slate-900">{{ group.passengers.length }}</span>
              <span class="text-xs text-slate-400">pasajeros</span>
            </div>
            <div class="flex flex-col items-center">
              <span class="text-lg font-bold text-indigo-600">{{ group.transfer.suggestedBuses }}</span>
              <span class="text-xs text-slate-400">micro{{ group.transfer.suggestedBuses !== 1 ? 's' : '' }}</span>
            </div>
          </div>
        </div>

        <!-- Toggle passengers -->
        <button @click="toggleGroup(group.transfer.id)" type="button"
          class="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 transition-colors">
          <ChevronDown class="w-3 h-3 transition-transform" :class="expandedGroups.has(group.transfer.id) ? 'rotate-180' : ''" />
          {{ expandedGroups.has(group.transfer.id) ? 'Ocultar' : 'Ver' }} pasajeros
        </button>

        <!-- Passengers -->
        <div v-if="expandedGroups.has(group.transfer.id)" class="flex flex-wrap gap-1.5 pt-1">
          <span v-for="p in group.passengers" :key="p.id"
            class="inline-flex items-center px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
            {{ p.firstName }} {{ p.name }}
          </span>
        </div>
      </div>

      <div class="px-5 py-2.5 border-t border-slate-100 text-xs text-slate-400">
        {{ totalPassengers }} reserva{{ totalPassengers !== 1 ? 's' : '' }} activa{{ totalPassengers !== 1 ? 's' : '' }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Bus, AlertCircle, ChevronDown } from 'lucide-vue-next'
import { adminGetBookingTransfersByProjectActive } from '../../services/adminBookingTransferService'
import type { BookingTransferResponseDto } from '../../types/bookingTransfer'
import type { TransferResponseDto } from '../../types/transfer'

interface Props { projectId: number }
const props = defineProps<Props>()

const bookings = ref<BookingTransferResponseDto[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const typeFilter = ref('')
const expandedGroups = ref<Set<number>>(new Set())

interface PassengerInfo { id: number; name: string; firstName: string }
interface TransferGroup { transfer: TransferResponseDto; passengers: PassengerInfo[] }

const filtered = computed(() =>
  typeFilter.value ? bookings.value.filter((b) => b.transfer.typeTransfer === typeFilter.value) : bookings.value
)

const grouped = computed<TransferGroup[]>(() => {
  const map = new Map<number, TransferGroup>()
  for (const b of filtered.value) {
    if (!map.has(b.transfer.id)) map.set(b.transfer.id, { transfer: b.transfer, passengers: [] })
    map.get(b.transfer.id)!.passengers.push({ id: b.participant.id, name: b.participant.name, firstName: b.participant.firstName })
  }
  return Array.from(map.values()).sort((a, b) => new Date(a.transfer.date).getTime() - new Date(b.transfer.date).getTime())
})

const totalPassengers = computed(() => filtered.value.length)

function formatDateTime(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function toggleGroup(id: number) {
  if (expandedGroups.value.has(id)) expandedGroups.value.delete(id)
  else expandedGroups.value.add(id)
  expandedGroups.value = new Set(expandedGroups.value)
}

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    bookings.value = await adminGetBookingTransfersByProjectActive(props.projectId)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

watch(() => props.projectId, (id) => { if (id) fetchData() }, { immediate: true })
</script>
