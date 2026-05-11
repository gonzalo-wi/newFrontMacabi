<template>
  <article class="group bg-white rounded-2xl border border-slate-200/70 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-lg hover:border-indigo-200/60 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col">
    <!-- Card header with badge + reservations -->
    <div class="px-5 pt-5 pb-4 flex items-center justify-between gap-3">
      <BaseBadge :color-class="typeTransferColors[transfer.typeTransfer]">
        {{ typeTransferLabels[transfer.typeTransfer] }}
      </BaseBadge>
      <div
        v-if="transfer.numberOfReservations > 0"
        class="flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200/80 px-2.5 py-1 rounded-full"
      >
        <Users class="w-3.5 h-3.5" />
        {{ transfer.numberOfReservations }} reserva{{ transfer.numberOfReservations !== 1 ? 's' : '' }}
      </div>
    </div>

    <!-- Route visualization -->
    <div class="px-5 pb-4 flex-1">
      <div class="flex gap-4">
        <!-- Timeline dots -->
        <div class="flex flex-col items-center gap-0 pt-1 flex-shrink-0">
          <div class="w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-indigo-50 shadow-sm flex-shrink-0"></div>
          <div class="w-px flex-1 min-h-[36px] border-l-2 border-dashed border-slate-200 my-1.5"></div>
          <div class="w-3 h-3 rounded-full bg-sky-500 ring-4 ring-sky-50 shadow-sm flex-shrink-0"></div>
        </div>

        <!-- Route text -->
        <div class="flex flex-col justify-between gap-2 flex-1 min-w-0">
          <div>
            <p class="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-0.5">Origen</p>
            <p class="font-bold text-slate-800 text-sm leading-snug">{{ transfer.origin }}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold text-sky-500 uppercase tracking-widest mb-0.5">Destino</p>
            <p class="font-bold text-slate-800 text-sm leading-snug">{{ transfer.destination }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Date/time pill -->
    <div class="mx-5 mb-4 flex items-center gap-2 text-xs text-slate-500 font-medium bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
      <ClockIcon class="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
      <span>{{ formatDateTime(transfer.date) }}</span>
    </div>

    <!-- Action -->
    <div class="px-5 pb-5">
      <!-- Sin inscripción -->
      <button
        v-if="!canBook"
        disabled
        class="w-full px-4 py-2.5 bg-slate-100 text-slate-400 rounded-xl font-medium cursor-not-allowed text-sm border border-slate-200/80 flex items-center justify-center gap-1.5"
      >
        <Lock class="w-3.5 h-3.5" />
        Inscribite para reservar
      </button>

      <!-- Inscripto, no reservado -->
      <button
        v-else-if="bookingId == null"
        @click="emit('book')"
        :disabled="isBookingLoading"
        class="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm active:scale-[0.98]"
      >
        <template v-if="isBookingLoading">
          <span class="animate-pulse">Reservando...</span>
        </template>
        <template v-else>
          <Plus class="w-4 h-4" />
          Reservar traslado
        </template>
      </button>

      <!-- Inscripto, ya reservado -->
      <div v-else class="flex gap-2">
        <div class="flex-1 px-4 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl font-semibold text-sm border border-emerald-200/80 flex items-center justify-center gap-1.5">
          <Check class="w-4 h-4" />
          Reservado
        </div>
        <button
          @click="emit('cancel')"
          :disabled="isBookingLoading"
          title="Cancelar reserva"
          class="px-4 py-2.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 hover:border-red-200 disabled:opacity-60 disabled:cursor-not-allowed text-slate-500 rounded-xl text-sm border border-slate-200/80 transition-all duration-200 flex items-center justify-center"
        >
          <X v-if="!isBookingLoading" class="w-4 h-4" />
          <span v-else class="w-4 h-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600"></span>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Transfer } from '../../types/transfer'
import { Clock, Users, Lock, Plus, Check, X } from 'lucide-vue-next'
import { formatDateTime } from '../../utils/formatDate'
import { typeTransferLabels, typeTransferColors } from '../../utils/labels'
import BaseBadge from '../shared/BaseBadge.vue'

interface Props {
  transfer: Transfer
  canBook?: boolean
  bookingId?: number | null
  isBookingLoading?: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  book: []
  cancel: []
}>()
</script>
