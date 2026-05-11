<template>
  <div>
    <EmptyState
      v-if="menus.length === 0"
      :icon="emptyIcon"
      title="No hay menús disponibles"
      description="No hay menús disponibles para este proyecto"
    />
    
    <div v-else class="space-y-6">
      <MenuCard
        v-for="menu in menus"
        :key="menu.id"
        :menu="menu"
        :can-book="canBook"
        :booking-by-meal-id="bookingByMealId"
        :loading-meal-ids="loadingMealIds"
        @book="(mealId, typeMenu) => emit('book', mealId, typeMenu)"
        @cancel="(bookingId, mealId) => emit('cancel', bookingId, mealId)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { markRaw } from 'vue'
import type { Menu, TypeMenu } from '../../types/menu'
import { UtensilsCrossed } from 'lucide-vue-next'
import EmptyState from '../shared/EmptyState.vue'
import MenuCard from './MenuCard.vue'

interface Props {
  menus: Menu[]
  canBook?: boolean
  bookingByMealId?: Map<number, number>
  loadingMealIds?: Set<number>
}

defineProps<Props>()

const emptyIcon = markRaw(UtensilsCrossed)

const emit = defineEmits<{
  book: [mealId: number, typeMenu: TypeMenu]
  cancel: [bookingId: number, mealId: number]
}>()
</script>
