<template>
  <div class="group bg-white rounded-2xl border border-slate-200/70 overflow-hidden hover:shadow-md hover:border-indigo-200/60 transition-all duration-200 flex flex-col">
    <!-- Visual area -->
    <div v-if="meal.imageUrl" class="aspect-[4/3] bg-slate-100 overflow-hidden flex-shrink-0">
      <img
        :src="meal.imageUrl"
        :alt="meal.name"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
      />
    </div>
    <div
      v-else
      class="aspect-[4/3] flex items-center justify-center flex-shrink-0"
      :class="emojiBg"
    >
      <span class="text-5xl select-none drop-shadow-sm">{{ mealEmoji }}</span>
    </div>

    <!-- Content -->
    <div class="p-4 flex flex-col flex-1 gap-3">
      <div class="flex-1">
        <div class="flex items-start justify-between gap-2 mb-1.5">
          <h4 class="font-bold text-slate-900 text-sm leading-snug">
            {{ meal.name }}
          </h4>
        </div>
        <p class="text-xs text-slate-500 leading-relaxed line-clamp-3">
          {{ meal.description }}
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseBadge class="text-xs shrink-0">
          {{ meal.clasification }}
        </BaseBadge>
      </div>

      <!-- No inscripción -->
      <button
        v-if="!canBook"
        disabled
        class="w-full px-3 py-2.5 bg-slate-100 text-slate-400 rounded-xl font-medium cursor-not-allowed text-xs border border-slate-200/80 flex items-center justify-center gap-1.5"
      >
        <Lock class="w-3 h-3" />
        Inscribite para reservar
      </button>

      <!-- Inscripto, no reservado -->
      <button
        v-else-if="bookingId == null"
        @click="emit('book')"
        :disabled="isBookingLoading"
        class="w-full px-3 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.98] shadow-sm"
      >
        <template v-if="isBookingLoading">
          <span class="animate-pulse">Reservando...</span>
        </template>
        <template v-else>
          <PlusIcon class="w-3.5 h-3.5" />
          Reservar
        </template>
      </button>

      <!-- Inscripto, ya reservado -->
      <div v-else class="flex gap-2">
        <div class="flex-1 px-3 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl font-semibold text-xs border border-emerald-200/80 flex items-center justify-center gap-1.5">
          <CheckIcon class="w-3.5 h-3.5" />
          Reservado
        </div>
        <button
          @click="emit('cancel')"
          :disabled="isBookingLoading"
          title="Cancelar reserva"
          class="px-3 py-2.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 hover:border-red-200 disabled:opacity-60 disabled:cursor-not-allowed text-slate-500 rounded-xl text-xs border border-slate-200/80 transition-all duration-200 flex items-center justify-center"
        >
          <XMarkIcon v-if="!isBookingLoading" class="w-3.5 h-3.5" />
          <span v-else class="w-3.5 h-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600"></span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Meal } from '../../types/menu'
import { Lock, Plus, Check, X } from 'lucide-vue-next'
import BaseBadge from '../shared/BaseBadge.vue'

interface Props {
  meal: Meal
  canBook?: boolean
  bookingId?: number | null
  isBookingLoading?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  book: []
  cancel: []
}>()

const mealEmoji = computed(() => {
  const name = props.meal.name.toLowerCase()
  if (name.includes('milanesa') || name.includes('carne')) return '🥩'
  if (name.includes('pollo')) return '🍗'
  if (name.includes('pasta') || name.includes('fideos')) return '🍝'
  if (name.includes('ensalada')) return '🥗'
  if (name.includes('pizza')) return '🍕'
  if (name.includes('sandwich') || name.includes('sándwich')) return '🥪'
  if (name.includes('empanada')) return '🥟'
  if (name.includes('postre') || name.includes('torta')) return '🍰'
  if (name.includes('sopa')) return '🍲'
  if (name.includes('fish') || name.includes('pescado')) return '🐟'
  return '🍽️'
})

const emojiBg = computed(() => {
  const name = props.meal.name.toLowerCase()
  if (name.includes('pollo') || name.includes('pizza')) return 'bg-gradient-to-br from-amber-50 to-orange-50'
  if (name.includes('ensalada')) return 'bg-gradient-to-br from-emerald-50 to-green-50'
  if (name.includes('pasta') || name.includes('fideos')) return 'bg-gradient-to-br from-yellow-50 to-amber-50'
  if (name.includes('postre') || name.includes('torta')) return 'bg-gradient-to-br from-pink-50 to-rose-50'
  return 'bg-gradient-to-br from-indigo-50 to-sky-50'
})
</script>
