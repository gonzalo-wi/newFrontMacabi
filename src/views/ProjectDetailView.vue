<template>
  <div class="min-h-screen bg-slate-50">
    <ErrorState
      v-if="projectError"
      title="No pudimos cargar el proyecto"
      message="Hubo un problema al conectar con el servidor. Por favor, intentá nuevamente."
      @retry="refetchProject"
    />

    <!-- Loading skeleton hero -->
    <div v-else-if="projectLoading" class="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 py-16 md:py-20 animate-pulse">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div class="h-4 bg-white/10 rounded w-24"></div>
        <div class="h-8 bg-white/10 rounded w-2/3"></div>
        <div class="h-5 bg-white/10 rounded w-1/2"></div>
        <div class="h-5 bg-white/10 rounded w-80"></div>
        <div class="flex gap-3 pt-2">
          <div class="h-10 bg-white/10 rounded-xl w-32"></div>
        </div>
      </div>
    </div>

    <!-- Project not found -->
    <div v-else-if="!project" class="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 gap-5">
      <div class="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
        <AlertCircle class="w-8 h-8 text-slate-400" />
      </div>
      <div class="space-y-1">
        <h2 class="text-xl font-bold text-slate-900">Proyecto no encontrado</h2>
        <p class="text-slate-500 text-sm max-w-xs">El proyecto que buscás no existe o fue eliminado.</p>
      </div>
      <router-link
        to="/"
        class="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm transition active:scale-[0.98]"
      >
        <ArrowLeft class="w-4 h-4" />
        Volver al inicio
      </router-link>
    </div>

    <!-- Project content -->
    <template v-else>
      <!-- Hero -->
      <section class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 pt-10 pb-14 md:pt-14 md:pb-20">
        <div class="absolute inset-0 pointer-events-none overflow-hidden">
          <div class="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-3xl"></div>
          <div class="absolute -bottom-20 left-1/3 w-[300px] h-[300px] bg-sky-500/10 rounded-full blur-3xl"></div>
          <div
            class="absolute inset-0 opacity-[0.04]"
            style="background-image: radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px); background-size: 24px 24px;"
          ></div>
        </div>

        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <!-- Breadcrumb -->
          <router-link
            to="/"
            class="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-sm font-medium transition-colors duration-200 mb-8 group"
          >
            <ArrowLeft class="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform duration-200" />
            Proyectos
          </router-link>

          <div class="max-w-2xl space-y-3">
            <h1 class="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
              {{ project.name }}
            </h1>
            <p class="text-slate-300 text-base leading-relaxed">
              {{ project.description }}
            </p>
            <div class="flex flex-wrap gap-3 pt-1">
              <span class="inline-flex items-center gap-1.5 text-sm text-slate-400 bg-white/8 border border-white/10 px-3 py-1.5 rounded-full">
                <Calendar class="w-3.5 h-3.5 text-slate-500" />
                {{ formatDate(project.date) }}
              </span>
              <span class="inline-flex items-center gap-1.5 text-sm text-slate-400 bg-white/8 border border-white/10 px-3 py-1.5 rounded-full">
                <User class="w-3.5 h-3.5 text-slate-500" />
                {{ project.userName }}
              </span>
            </div>

            <!-- Participant actions -->
            <div class="flex flex-wrap items-center gap-3 pt-3">
              <button
                v-if="!isParticipant"
                @click="join"
                :disabled="participantLoading"
                class="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25 active:scale-[0.98]"
              >
                <User class="w-4 h-4" />
                {{ participantLoading ? 'Inscribiendo...' : 'Inscribirme al evento' }}
              </button>

              <template v-else>
                <div class="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm font-semibold rounded-xl">
                  <CheckCircle2 class="w-4 h-4" />
                  Inscripto
                </div>
                <button
                  @click="leave"
                  :disabled="participantLoading"
                  class="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/8 hover:bg-white/15 border border-white/15 disabled:opacity-50 disabled:cursor-not-allowed text-slate-400 hover:text-white font-medium text-sm rounded-xl transition-all duration-200"
                >
                  {{ participantLoading ? 'Procesando...' : 'Desanotarme' }}
                </button>
              </template>

              <p v-if="participantError" class="text-red-400 text-xs font-medium">
                {{ participantError }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Sticky tab bar -->
      <div class="sticky top-[62px] z-10 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav class="flex">
            <button
              @click="activeTab = 'meals'"
              class="relative px-6 py-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none"
              :class="activeTab === 'meals' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900'"
            >
              <span class="flex items-center gap-2">
                <UtensilsCrossed class="w-4 h-4" />
                Comidas
              </span>
              <span
                v-if="activeTab === 'meals'"
                class="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full"
              ></span>
            </button>
            <button
              @click="activeTab = 'transfers'"
              class="relative px-6 py-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none"
              :class="activeTab === 'transfers' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900'"
            >
              <span class="flex items-center gap-2">
                <Bus class="w-4 h-4" />
                Traslados
              </span>
              <span
                v-if="activeTab === 'transfers'"
                class="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-t-full"
              ></span>
            </button>
          </nav>
        </div>
      </div>

      <!-- Tab content -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[60vh]">

        <!-- Meals tab -->
        <div v-show="activeTab === 'meals'">
          <div class="flex items-center gap-1 mb-8 bg-white border border-slate-200/80 shadow-sm p-1 rounded-xl w-fit">
            <button
              @click="menuType = 'LUNCH'"
              class="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              :class="menuType === 'LUNCH'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'"
            >
              <Sun class="w-4 h-4" /> Almuerzo
            </button>
            <button
              @click="menuType = 'DINNER'"
              class="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              :class="menuType === 'DINNER'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'"
            >
              <Moon class="w-4 h-4" /> Cena
            </button>
          </div>

          <Transition name="menu-fade" mode="out-in">
            <div :key="menuType">
              <ErrorState
                v-if="menusError"
                title="No pudimos cargar los menús"
                message="Hubo un problema al cargar la información. Por favor, intentá nuevamente."
                @retry="refetchMenus"
              />
              <LoadingState v-else-if="menusLoading" />
              <template v-else>
                <div
                  v-if="bookingError"
                  class="mb-6 flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium"
                >
                  <AlertCircle class="w-4 h-4 flex-shrink-0" />
                  {{ bookingError }}
                </div>
                <MenuSection
                  :menus="menus"
                  :can-book="isParticipant"
                  :booking-by-meal-id="bookingByMealId"
                  :loading-meal-ids="loadingMealIds"
                  @book="(mealId, typeMenu) => book(mealId, typeMenu)"
                  @cancel="(bookingId, mealId) => cancel(bookingId, mealId)"
                />
              </template>
            </div>
          </Transition>
        </div>

        <!-- Transfers tab -->
        <div v-show="activeTab === 'transfers'">
          <div class="flex items-center gap-1 mb-8 bg-white border border-slate-200/80 shadow-sm p-1 rounded-xl w-fit">
            <button
              @click="transferType = 'OUTBOUND'"
              class="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              :class="transferType === 'OUTBOUND'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'"
            >
              <ArrowRightIcon class="w-4 h-4" /> Ida
            </button>
            <button
              @click="transferType = 'RETURN'"
              class="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              :class="transferType === 'RETURN'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700'"
            >
              <ArrowLeft class="w-4 h-4" /> Vuelta
            </button>
          </div>

          <Transition name="menu-fade" mode="out-in">
            <div :key="transferType">
              <ErrorState
                v-if="transfersError"
                title="No pudimos cargar los traslados"
                message="Hubo un problema al cargar la información. Por favor, intentá nuevamente."
                @retry="refetchTransfers"
              />
              <LoadingState v-else-if="transfersLoading" />
              <template v-else>
                <div
                  v-if="transferBookingError"
                  class="mb-6 flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl font-medium"
                >
                  <AlertCircle class="w-4 h-4 flex-shrink-0" />
                  {{ transferBookingError }}
                </div>
                <TransferSection
                  :transfers="transfers"
                  :can-book="isParticipant"
                  :booking-by-transfer-id="bookingByTransferId"
                  :loading-transfer-ids="loadingTransferIds"
                  @book="(transferId) => bookTransfer(transferId)"
                  @cancel="(bookingId, transferId) => cancelTransfer(bookingId, transferId)"
                />
              </template>
            </div>
          </Transition>
        </div>

      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Calendar, User, ArrowLeft, AlertCircle, CheckCircle2, UtensilsCrossed, Bus, Sun, Moon, ArrowRight as ArrowRightIcon } from 'lucide-vue-next'
import { useProjectDetail } from '../composables/useProjectDetail'
import { useParticipant } from '../composables/useParticipant'
import { useBookings } from '../composables/useBookings'
import { useTransferBookings } from '../composables/useTransferBookings'
import type { TypeMenu } from '../types/menu'
import { useProjectMenus } from '../composables/useProjectMenus'
import { useProjectTransfers } from '../composables/useProjectTransfers'
import { formatDate } from '../utils/formatDate'
import MenuSection from '../components/menus/MenuSection.vue'
import TransferSection from '../components/transfers/TransferSection.vue'
import LoadingState from '../components/shared/LoadingState.vue'
import ErrorState from '../components/shared/ErrorState.vue'

const route = useRoute()

const projectId = computed(() => Number(route.params.id))
const activeTab = ref<'meals' | 'transfers'>('meals')

const {
  data: project,
  loading: projectLoading,
  error: projectError,
  refetch: refetchProject
} = useProjectDetail(projectId.value)

const {
  participantId,
  isParticipant,
  loading: participantLoading,
  error: participantError,
  join,
  leave,
} = useParticipant(projectId.value)

const { bookingByMealId, loadingMealIds, error: bookingError, book, cancel } = useBookings(participantId)
const { bookingByTransferId, loadingTransferIds, error: transferBookingError, book: bookTransfer, cancel: cancelTransfer } = useTransferBookings(participantId)

const menuType = ref<'LUNCH' | 'DINNER'>('LUNCH')

const {
  data: menus,
  loading: menusLoading,
  error: menusError,
  refetch: refetchMenus
} = useProjectMenus(projectId.value, menuType)

const transferType = ref<'OUTBOUND' | 'RETURN'>('OUTBOUND')

const {
  data: transfers,
  loading: transfersLoading,
  error: transfersError,
  refetch: refetchTransfers
} = useProjectTransfers(projectId.value, transferType)

watch(project, () => {
  if (project.value) {
    document.title = `${project.value.name} - Macabi`
  }
})

onMounted(() => {
  if (project.value) {
    document.title = `${project.value.name} - Macabi`
  }
})
</script>

<style scoped>
.menu-fade-enter-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.menu-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.menu-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.menu-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
