<template>
  <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div class="relative mb-5">
      <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 border border-slate-200/80 flex items-center justify-center shadow-sm">
        <component :is="icon" class="w-7 h-7 text-slate-400" />
      </div>
      <div class="absolute -inset-2 bg-slate-100/60 rounded-3xl -z-10 blur-md"></div>
    </div>
    <h3 class="text-base font-bold text-slate-800 mb-1.5">
      {{ title }}
    </h3>
    <p class="text-sm text-slate-500 max-w-xs leading-relaxed">
      {{ description }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { markRaw } from 'vue'
import { Inbox } from 'lucide-vue-next'

interface Props {
  icon?: object
  title: string
  description: string
}

withDefaults(defineProps<Props>(), {
  icon: () => markRaw(Inbox)
})
</script>
