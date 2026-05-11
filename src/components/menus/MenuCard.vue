<template>
  <article class="bg-white rounded-2xl border border-slate-200/70 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] overflow-hidden">
    <!-- Header -->
    <div class="px-5 py-4 flex items-center justify-between gap-4 border-b border-slate-100" :class="headerBg">
      <div class="flex items-center gap-3">
        <div class="flex flex-col">
          <span class="text-xs font-semibold uppercase tracking-wide opacity-70">Menú</span>
          <span class="font-bold text-base leading-tight">{{ typeMenuLabels[menu.typeMenu] }}</span>
        </div>
        <div class="h-8 w-px bg-current opacity-15"></div>
        <div class="flex items-center gap-1.5 text-sm opacity-80">
          <Calendar class="w-3.5 h-3.5" />
          <span class="font-medium">{{ formatDate(menu.date) }}</span>
        </div>
      </div>
      <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-black/10 backdrop-blur-sm">
        {{ menu.meals.length }} {{ menu.meals.length === 1 ? 'plato' : 'platos' }}
      </span>
    </div>

    <div class="p-5">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MealCard
          v-for="meal in menu.meals"
          :key="meal.id"
          :meal="meal"
          :can-book="canBook"
          :booking-id="bookingByMealId?.get(meal.id) ?? null"
          :is-booking-loading="loadingMealIds?.has(meal.id) ?? false"
          @book="emit('book', meal.id, menu.typeMenu)"
          @cancel="emit('cancel', bookingByMealId!.get(meal.id)!, meal.id)"
        />
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Menu, TypeMenu } from '../../types/menu'
import { Calendar } from 'lucide-vue-next'
import { formatDate } from '../../utils/formatDate'
import { typeMenuLabels } from '../../utils/labels'
import MealCard from './MealCard.vue'

interface Props {
  menu: Menu
  canBook?: boolean
  bookingByMealId?: Map<number, number>
  loadingMealIds?: Set<number>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  book: [mealId: number, typeMenu: TypeMenu]
  cancel: [bookingId: number, mealId: number]
}>()

const headerBg = computed(() => {
  switch (props.menu.typeMenu) {
    case 'LUNCH': return 'bg-gradient-to-r from-amber-500 to-orange-400 text-white'
    case 'DINNER': return 'bg-gradient-to-r from-indigo-600 to-violet-500 text-white'
    case 'BREAKFAST': return 'bg-gradient-to-r from-sky-500 to-cyan-400 text-white'
    case 'SNACK': return 'bg-gradient-to-r from-emerald-500 to-teal-400 text-white'
    default: return 'bg-gradient-to-r from-slate-600 to-slate-500 text-white'
  }
})
</script>
