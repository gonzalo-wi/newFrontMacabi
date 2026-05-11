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
            <h2 class="text-base font-bold text-slate-900">Asignar reserva de comida</h2>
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

            <!-- Meal selector -->
            <div class="space-y-1.5" ref="mealContainer">
              <label class="text-sm font-medium text-slate-700">Comida <span class="text-red-500">*</span></label>
              <button type="button" @click="toggleMeal"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors bg-white text-left"
                :class="errors.mealId ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-indigo-400'">
                <span :class="selectedMeal ? 'text-slate-800' : 'text-slate-400'">
                  {{ loadingMeals ? 'Cargando...' : selectedMeal ? selectedMeal.name : 'Seleccioná una comida' }}
                </span>
                <ChevronDown class="w-4 h-4 text-slate-400 shrink-0 transition-transform" :class="mealOpen ? 'rotate-180' : ''" />
              </button>
              <p v-if="errors.mealId" class="text-xs text-red-500">{{ errors.mealId }}</p>
              <Teleport to="body">
                <div v-if="mealOpen" ref="mealEl" :style="mealStyle"
                  class="fixed z-[200] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
                  <div class="px-3 py-2 border-b border-slate-100">
                    <input ref="mealSearchInput" v-model="mealSearch" type="text" placeholder="Buscar comida..."
                      class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-indigo-400" @click.stop />
                  </div>
                  <ul class="max-h-48 overflow-y-auto py-1">
                    <li v-for="m in filteredMeals" :key="m.id" @click="selectMeal(m)"
                      class="flex items-center gap-3 px-3.5 py-2.5 hover:bg-indigo-50 cursor-pointer text-sm transition-colors"
                      :class="form.mealId === m.id ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-800'">
                      <img v-if="m.imageUrl" :src="m.imageUrl" class="w-8 h-8 rounded-lg object-cover shrink-0" alt="" />
                      <div v-else class="w-8 h-8 rounded-lg bg-slate-100 shrink-0 flex items-center justify-center">
                        <UtensilsCrossed class="w-3.5 h-3.5 text-slate-300" />
                      </div>
                      <div>
                        <p>{{ m.name }}</p>
                        <p v-if="m.clasification" class="text-xs text-slate-400 font-normal">{{ m.clasification }}</p>
                      </div>
                    </li>
                    <li v-if="filteredMeals.length === 0" class="px-3.5 py-3 text-sm text-slate-400 text-center">Sin resultados</li>
                  </ul>
                </div>
              </Teleport>
            </div>

            <!-- typeMenu toggle -->
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-slate-700">Turno <span class="text-red-500">*</span></label>
              <div class="flex gap-2">
                <button v-for="opt in typeMenuOptions" :key="opt.value" type="button" @click="form.typeMenu = opt.value"
                  class="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
                  :class="form.typeMenu === opt.value
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'">
                  {{ opt.label }}
                </button>
              </div>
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
import { X, AlertCircle, ChevronDown, UtensilsCrossed } from 'lucide-vue-next'
import { adminCreateBookingMeal } from '../../services/adminBookingMealService'
import { adminGetAllMeals } from '../../services/adminMealService'
import { adminGetParticipants } from '../../services/adminProjectService'
import type { BookingMealResponseDto } from '../../types/booking'
import type { ParticipantResponseDto } from '../../types/admin'
import type { Meal, TypeMenu } from '../../types/menu'

interface Props { modelValue: boolean; projectId: number }
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'saved', booking: BookingMealResponseDto): void
}>()

const loading = ref(false)
const serverError = ref<string | null>(null)

interface Form { participantId: number | null; mealId: number | null; typeMenu: TypeMenu; active: boolean }
const form = ref<Form>({ participantId: null, mealId: null, typeMenu: 'LUNCH', active: true })
const errors = ref<Partial<Record<keyof Form, string>>>({})

const typeMenuOptions: { value: TypeMenu; label: string }[] = [
  { value: 'LUNCH', label: 'Almuerzo' },
  { value: 'DINNER', label: 'Cena' },
]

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
  if (participantOpen.value) mealOpen.value = false
}
function selectParticipant(p: ParticipantResponseDto) { form.value.participantId = p.id; participantOpen.value = false }

// ── Meals dropdown ────────────────────────────────────────────────────
const meals = ref<Meal[]>([])
const loadingMeals = ref(false)
const mealSearch = ref('')
const mealOpen = ref(false)
const mealContainer = ref<HTMLElement | null>(null)
const mealEl = ref<HTMLElement | null>(null)
const mealSearchInput = ref<HTMLInputElement | null>(null)
const mealStyle = ref({})

const selectedMeal = computed(() => meals.value.find((m) => m.id === form.value.mealId) ?? null)
const filteredMeals = computed(() => {
  const q = mealSearch.value.trim().toLowerCase()
  return q ? meals.value.filter((m) => m.name.toLowerCase().includes(q) || m.clasification?.toLowerCase().includes(q)) : meals.value
})

function toggleMeal() {
  if (!mealOpen.value) {
    const el = mealContainer.value
    if (el) { const r = el.getBoundingClientRect(); mealStyle.value = { top: `${r.bottom + 4}px`, left: `${r.left}px`, width: `${r.width}px` } }
    mealSearch.value = ''
    setTimeout(() => mealSearchInput.value?.focus(), 50)
  }
  mealOpen.value = !mealOpen.value
  if (mealOpen.value) participantOpen.value = false
}
function selectMeal(m: Meal) { form.value.mealId = m.id; mealOpen.value = false }

function closeDropdowns(e: MouseEvent) {
  const t = e.target as Node
  if (!participantContainer.value?.contains(t) && !participantEl.value?.contains(t)) participantOpen.value = false
  if (!mealContainer.value?.contains(t) && !mealEl.value?.contains(t)) mealOpen.value = false
}

watch(() => props.modelValue, async (open) => {
  if (!open) { document.removeEventListener('mousedown', closeDropdowns); return }
  document.addEventListener('mousedown', closeDropdowns)
  serverError.value = null
  errors.value = {}
  form.value = { participantId: null, mealId: null, typeMenu: 'LUNCH', active: true }

  loadingParticipants.value = true
  loadingMeals.value = true
  try {
    const [p, m] = await Promise.all([
      adminGetParticipants(props.projectId),
      adminGetAllMeals(),
    ])
    participants.value = p
    meals.value = m
  } catch { /* non-blocking */ } finally {
    loadingParticipants.value = false
    loadingMeals.value = false
  }
})

function validate(): boolean {
  errors.value = {}
  if (!form.value.participantId) errors.value.participantId = 'Seleccioná un participante.'
  if (!form.value.mealId) errors.value.mealId = 'Seleccioná una comida.'
  return Object.keys(errors.value).length === 0
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  serverError.value = null
  try {
    const result = await adminCreateBookingMeal({
      participantId: form.value.participantId!,
      mealId: form.value.mealId!,
      typeMenu: form.value.typeMenu,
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
