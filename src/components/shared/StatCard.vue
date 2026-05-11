<template>
  <component
    :is="to ? RouterLink : 'div'"
    :to="to"
    class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4 transition-all duration-200"
    :class="to ? 'hover:shadow-card-hover hover:border-indigo-200/60 hover:-translate-y-0.5 cursor-pointer' : ''"
  >
    <div
      class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
      :class="bgClass"
    >
      <component :is="icon" class="w-6 h-6" :class="iconClass" />
    </div>
    <div class="min-w-0 flex-1">
      <div v-if="loading" class="space-y-1.5">
        <div class="h-7 w-14 bg-slate-100 rounded animate-pulse" />
        <div class="h-4 w-20 bg-slate-100 rounded animate-pulse" />
      </div>
      <template v-else>
        <p class="text-2xl font-bold text-slate-900 leading-none tabular-nums">{{ value ?? '—' }}</p>
        <p class="text-sm text-slate-500 mt-1 truncate">{{ label }}</p>
      </template>
    </div>
  </component>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import { RouterLink } from 'vue-router'

interface Props {
  icon: Component
  label: string
  value?: string | number
  loading?: boolean
  to?: string
  bgClass?: string
  iconClass?: string
}

withDefaults(defineProps<Props>(), {
  loading: false,
  bgClass: 'bg-indigo-50',
  iconClass: 'text-indigo-600',
})
</script>
