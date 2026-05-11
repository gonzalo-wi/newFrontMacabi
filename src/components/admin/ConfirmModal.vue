<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="$emit('update:modelValue', false)" />
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
          <!-- Icon -->
          <div
            class="w-11 h-11 rounded-2xl flex items-center justify-center"
            :class="variant === 'danger' ? 'bg-red-100' : 'bg-amber-100'"
          >
            <AlertTriangle
              class="w-5 h-5"
              :class="variant === 'danger' ? 'text-red-600' : 'text-amber-600'"
            />
          </div>

          <!-- Text -->
          <div class="space-y-1">
            <h3 class="text-base font-bold text-slate-900">{{ title }}</h3>
            <p class="text-sm text-slate-500 leading-relaxed">{{ message }}</p>
          </div>

          <!-- Actions -->
          <div class="flex gap-2 pt-1">
            <button
              @click="$emit('update:modelValue', false)"
              class="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              @click="onConfirm"
              :disabled="loading"
              class="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60"
              :class="variant === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'"
            >
              {{ loading ? 'Eliminando...' : confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'

interface Props {
  modelValue: boolean
  title?: string
  message?: string
  confirmLabel?: string
  variant?: 'danger' | 'warning'
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '¿Estás seguro?',
  message: 'Esta acción no se puede deshacer.',
  confirmLabel: 'Confirmar',
  variant: 'danger',
  loading: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'confirm'): void
}>()

function onConfirm() {
  emit('confirm')
}
</script>
