<template>
  <div class="flex items-start sm:items-center justify-between gap-4 flex-col sm:flex-row">
    <div>
      <h2 class="text-xl font-bold text-slate-900">{{ title }}</h2>
      <p v-if="description" class="text-sm text-slate-500 mt-0.5">{{ description }}</p>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
interface Props {
  title: string
  description?: string
}

defineProps<Props>()
</script>
