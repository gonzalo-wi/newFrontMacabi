<template>
  <article class="group bg-white rounded-2xl overflow-hidden border border-slate-200/70 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_32px_-8px_rgba(79,70,229,0.18)] hover:-translate-y-1 hover:border-indigo-200/60 transition-all duration-300 flex flex-col">
    <!-- Gradient header with project name -->
    <div class="px-6 py-5 bg-gradient-to-br from-indigo-600 to-sky-500 relative overflow-hidden flex-shrink-0">
      <div
        class="absolute inset-0 opacity-20"
        style="background-image: radial-gradient(circle at 75% 30%, rgba(255,255,255,0.5) 0%, transparent 60%);"
      ></div>
      <h3 class="relative text-base font-bold text-white leading-snug line-clamp-2 drop-shadow-sm">
        {{ project.name }}
      </h3>
    </div>

    <div class="p-5 flex flex-col flex-1 gap-4">
      <p class="text-sm text-slate-500 leading-relaxed flex-1 line-clamp-3">
        {{ project.description }}
      </p>

      <div class="flex flex-wrap gap-2">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-100">
          <Calendar class="w-3.5 h-3.5 flex-shrink-0" />
          {{ formatDate(project.date) }}
        </span>
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium border border-slate-200/70">
          <User class="w-3.5 h-3.5 flex-shrink-0" />
          <span class="truncate max-w-[120px]">{{ project.userName }}</span>
        </span>
      </div>

      <router-link
        :to="`/projects/${project.id}`"
        class="group/btn flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl font-semibold text-sm transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 ring-indigo-500 ring-offset-2"
      >
        Ver proyecto
        <ArrowRight class="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform duration-200" />
      </router-link>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Project } from '../../types/project'
import { Calendar, User, ArrowRight } from 'lucide-vue-next'
import { formatDate } from '../../utils/formatDate'

interface Props {
  project: Project
}

defineProps<Props>()
</script>
