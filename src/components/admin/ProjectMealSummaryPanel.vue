<template>
  <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
    <!-- Panel header -->
    <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100">
      <div class="flex items-center gap-2">
        <UtensilsCrossed class="w-4 h-4 text-indigo-500" />
        <h3 class="font-semibold text-slate-800 text-sm">Comidas a preparar</h3>
      </div>
      <div class="flex gap-1.5">
        <button v-for="opt in [{ value: '', label: 'Todos' }, { value: 'LUNCH', label: 'Almuerzo' }, { value: 'DINNER', label: 'Cena' }]"
          :key="opt.value" @click="typeFilter = opt.value"
          class="px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors"
          :class="typeFilter === opt.value ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 text-slate-600 hover:border-indigo-400 bg-white'">
          {{ opt.label }}
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="p-5 space-y-2.5">
      <div v-for="i in 3" :key="i" class="h-14 bg-slate-100 rounded-xl animate-pulse" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="flex flex-col items-center gap-2 py-10 text-center px-6">
      <AlertCircle class="w-6 h-6 text-red-400" />
      <p class="text-sm text-slate-500">{{ error }}</p>
      <button @click="fetchData" class="text-indigo-600 text-sm font-medium hover:underline">Reintentar</button>
    </div>

    <!-- Empty -->
    <div v-else-if="grouped.length === 0" class="flex flex-col items-center gap-2 py-10 text-center px-6">
      <UtensilsCrossed class="w-6 h-6 text-slate-300" />
      <p class="text-sm text-slate-400">Sin reservas de comida activas{{ typeFilter ? ' para este turno' : '' }}.</p>
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-slate-50 border-b border-slate-100">
            <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-2.5">Comida</th>
            <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-2.5 hidden sm:table-cell">Clasificación</th>
            <th class="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-2.5">Turno</th>
            <th class="text-right text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-2.5">Porciones</th>
            <th class="px-5 py-2.5 w-8"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-50">
          <template v-for="group in grouped" :key="`${group.meal.id}-${group.typeMenu}`">
            <tr class="hover:bg-slate-50/60 transition-colors cursor-pointer group" @click="toggleGroup(`${group.meal.id}-${group.typeMenu}`)">
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <img v-if="group.meal.imageUrl" :src="group.meal.imageUrl" class="w-8 h-8 rounded-lg object-cover shrink-0" alt="" />
                  <div v-else class="w-8 h-8 rounded-lg bg-slate-100 shrink-0 flex items-center justify-center">
                    <UtensilsCrossed class="w-3 h-3 text-slate-300" />
                  </div>
                  <span class="font-semibold text-slate-800">{{ group.meal.name }}</span>
                </div>
              </td>
              <td class="px-5 py-3 text-slate-500 hidden sm:table-cell">{{ group.meal.clasification ?? '—' }}</td>
              <td class="px-5 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                  :class="group.typeMenu === 'LUNCH' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'">
                  {{ group.typeMenu === 'LUNCH' ? 'Almuerzo' : 'Cena' }}
                </span>
              </td>
              <td class="px-5 py-3 text-right font-bold text-slate-900">{{ group.participants.length }}</td>
              <td class="px-5 py-3">
                <ChevronDown class="w-3.5 h-3.5 text-slate-400 transition-transform" :class="expandedGroups.has(`${group.meal.id}-${group.typeMenu}`) ? 'rotate-180' : ''" />
              </td>
            </tr>
            <!-- Expanded participant list -->
            <tr v-if="expandedGroups.has(`${group.meal.id}-${group.typeMenu}`)" :key="`${group.meal.id}-${group.typeMenu}-participants`">
              <td colspan="5" class="px-5 py-2 bg-slate-50/80">
                <div class="flex flex-wrap gap-1.5 py-1">
                  <span v-for="p in group.participants" :key="p.id"
                    class="inline-flex items-center px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
                    {{ p.firstName }} {{ p.name }}
                  </span>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>

      <div class="px-5 py-2.5 border-t border-slate-100 text-xs text-slate-400">
        {{ totalPortions }} porción{{ totalPortions !== 1 ? 'es' : '' }} en total
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { UtensilsCrossed, AlertCircle, ChevronDown } from 'lucide-vue-next'
import { adminGetBookingMealsByProjectActive } from '../../services/adminBookingMealService'
import type { BookingMealResponseDto } from '../../types/booking'
import type { Meal } from '../../types/menu'

interface Props {
  projectId: number
}
const props = defineProps<Props>()

const bookings = ref<BookingMealResponseDto[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const typeFilter = ref('')
const expandedGroups = ref<Set<string>>(new Set())

interface ParticipantInfo { id: number; name: string; firstName: string }
interface MealGroup { meal: Meal; typeMenu: string; participants: ParticipantInfo[] }

const filtered = computed(() =>
  typeFilter.value ? bookings.value.filter((b) => b.typeMenu === typeFilter.value) : bookings.value
)

const grouped = computed<MealGroup[]>(() => {
  const map = new Map<string, MealGroup>()
  for (const b of filtered.value) {
    const key = `${b.meal.id}-${b.typeMenu}`
    if (!map.has(key)) map.set(key, { meal: b.meal, typeMenu: b.typeMenu, participants: [] })
    map.get(key)!.participants.push({ id: b.participant.id, name: b.participant.name, firstName: b.participant.firstName })
  }
  return Array.from(map.values()).sort((a, b) => a.meal.name.localeCompare(b.meal.name))
})

const totalPortions = computed(() => filtered.value.length)

function toggleGroup(key: string) {
  if (expandedGroups.value.has(key)) expandedGroups.value.delete(key)
  else expandedGroups.value.add(key)
  expandedGroups.value = new Set(expandedGroups.value)
}

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    bookings.value = await adminGetBookingMealsByProjectActive(props.projectId)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

watch(() => props.projectId, (id) => { if (id) fetchData() }, { immediate: true })
</script>
