<template>
  <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div class="relative mb-5">
      <div class="w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center shadow-sm">
        <AlertCircle class="w-8 h-8 text-red-500" />
      </div>
      <div class="absolute -inset-2 bg-red-50/80 rounded-3xl -z-10 blur-md"></div>
      <div class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-sm"></div>
    </div>
    <h3 class="text-base font-bold text-slate-900 mb-1.5">
      {{ title }}
    </h3>
    <p class="text-sm text-slate-500 mb-7 max-w-xs leading-relaxed">
      {{ message }}
    </p>
    <button
      @click="onRetry"
      class="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-sm transition-all duration-200 active:scale-[0.98] shadow-sm focus-visible:ring-2 ring-slate-500 ring-offset-2"
    >
      <RotateCcw class="w-4 h-4" />
      Reintentar
    </button>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle, RotateCcw } from 'lucide-vue-next'

interface Props {
  title?: string
  message?: string
}

withDefaults(defineProps<Props>(), {
  title: 'Ocurrió un error',
  message: 'No pudimos cargar la información. Por favor, intenta nuevamente.'
})

const emit = defineEmits<{
  retry: []
}>()

function onRetry() {
  emit('retry')
}
</script>
