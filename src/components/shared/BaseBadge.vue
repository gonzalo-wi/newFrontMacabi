<template>
  <span
    class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border transition"
    :class="colorClass"
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
interface Props {
  colorClass?: string
}

withDefaults(defineProps<Props>(), {
  colorClass: 'bg-slate-100 text-slate-800 border-slate-200'
})
</script>
