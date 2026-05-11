<template>
  <div>
    <EmptyState
      v-if="transfers.length === 0"
      :icon="emptyIcon"
      title="No hay traslados disponibles"
      description="No hay traslados disponibles para este proyecto"
    />
    
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TransferCard
        v-for="transfer in transfers"
        :key="transfer.id"
        :transfer="transfer"
        :can-book="canBook"
        :booking-id="bookingByTransferId?.get(transfer.id) ?? null"
        :is-booking-loading="loadingTransferIds?.has(transfer.id) ?? false"
        @book="emit('book', transfer.id)"
        @cancel="emit('cancel', bookingByTransferId!.get(transfer.id)!, transfer.id)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { markRaw } from 'vue'
import type { Transfer } from '../../types/transfer'
import { Truck } from 'lucide-vue-next'
import EmptyState from '../shared/EmptyState.vue'
import TransferCard from './TransferCard.vue'

interface Props {
  transfers: Transfer[]
  canBook?: boolean
  bookingByTransferId?: Map<number, number>
  loadingTransferIds?: Set<number>
}

defineProps<Props>()

const emptyIcon = markRaw(Truck)

const emit = defineEmits<{
  book: [transferId: number]
  cancel: [bookingId: number, transferId: number]
}>()
</script>
