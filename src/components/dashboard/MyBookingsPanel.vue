<template>
  <section class="bg-white border-b border-slate-100">
    <AppContainer>
      <div class="py-8">
        <div class="flex items-center gap-2 mb-6">
          <div class="w-1 h-6 bg-indigo-500 rounded-full"></div>
          <h2 class="text-xl font-bold text-slate-800">Mis reservas</h2>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex gap-4">
          <div
            v-for="i in 2"
            :key="i"
            class="flex-1 h-36 rounded-2xl bg-slate-100 animate-pulse"
          ></div>
        </div>

        <!-- Empty -->
        <div
          v-else-if="summaries.length === 0"
          class="flex items-center gap-3 text-slate-400 bg-slate-50 rounded-2xl px-5 py-4 text-sm"
        >
          <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
          </svg>
          Todavía no te inscribiste en ningún proyecto.
        </div>

        <!-- Cards -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <RouterLink
            v-for="s in summaries"
            :key="s.project.id"
            :to="`/projects/${s.project.id}`"
            class="group relative flex flex-col gap-4 bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200"
          >
            <!-- Project header -->
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                  {{ s.project.name }}
                </p>
                <p class="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                  </svg>
                  {{ formatDate(s.project.date) }}
                </p>
              </div>
              <span class="shrink-0 w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              </span>
            </div>

            <!-- Stats -->
            <div class="flex gap-3 mt-auto">
              <!-- Meals -->
              <div
                class="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg"
                :class="s.mealBookings.length > 0 ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-slate-400'"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.871c1.355 0 2.697.056 4.024.166C17.155 8.51 18 9.473 18 10.608v2.513M15 8.25v-1.5m-6 1.5v-1.5m12 9.75-1.5.75a3.354 3.354 0 0 1-3 0 3.354 3.354 0 0 0-3 0 3.354 3.354 0 0 1-3 0 3.354 3.354 0 0 0-3 0 3.354 3.354 0 0 1-1.5-.75m0-7.5C3 14.25 3 14.25 3 15m0 0-.375 1.5M21 15c0 0 0-.75-3-3.75m3 3.75.375 1.5M3 15h18" />
                </svg>
                <span class="font-medium">{{ s.mealBookings.length }}</span>
                <span>{{ s.mealBookings.length === 1 ? 'comida' : 'comidas' }}</span>
              </div>

              <!-- Transfers -->
              <div
                class="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg"
                :class="s.transferBookings.length > 0 ? 'bg-sky-50 text-sky-700' : 'bg-slate-100 text-slate-400'"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                </svg>
                <span class="font-medium">{{ s.transferBookings.length }}</span>
                <span>{{ s.transferBookings.length === 1 ? 'traslado' : 'traslados' }}</span>
              </div>
            </div>

            <!-- Meal type chips -->
            <div v-if="s.mealBookings.length > 0" class="flex flex-wrap gap-1.5">
              <span
                v-for="b in uniqueMealTypes(s.mealBookings)"
                :key="b"
                class="text-[11px] font-medium px-2 py-0.5 rounded-full border"
                :class="typeMenuColors[b]"
              >
                {{ typeMenuLabels[b] }}
              </span>
            </div>
          </RouterLink>
        </div>
      </div>
    </AppContainer>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AppContainer from '../layout/AppContainer.vue'
import { useMyDashboard } from '../../composables/useMyDashboard'
import type { BookingMeal } from '../../types/booking'
import type { TypeMenu } from '../../types/menu'
import { typeMenuLabels, typeMenuColors } from '../../utils/labels'
import { formatDate } from '../../utils/formatDate'

const { summaries, loading } = useMyDashboard()

function uniqueMealTypes(bookings: BookingMeal[]): TypeMenu[] {
  return [...new Set(bookings.map((b) => b.typeMenu))]
}
</script>
