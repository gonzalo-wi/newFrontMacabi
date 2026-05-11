<template>
  <div class="space-y-6">
    <div
      v-for="i in 2"
      :key="i"
      class="bg-white rounded-2xl border border-slate-200/70 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)] overflow-hidden animate-pulse"
    >
      <div class="px-5 py-4 bg-slate-200 flex items-center justify-between">
        <div class="h-5 bg-slate-300 rounded-lg w-28"></div>
        <div class="h-5 bg-slate-300 rounded-full w-16"></div>
      </div>
      <div class="p-5">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="j in 3"
            :key="j"
            class="bg-slate-100 rounded-2xl overflow-hidden"
          >
            <div class="aspect-[4/3] bg-slate-200"></div>
            <div class="p-4 space-y-2">
              <div class="h-4 bg-slate-200 rounded w-3/4"></div>
              <div class="h-3 bg-slate-200 rounded w-full"></div>
              <div class="h-3 bg-slate-200 rounded w-4/5"></div>
              <div class="h-8 bg-slate-200 rounded-xl w-full mt-3"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>
