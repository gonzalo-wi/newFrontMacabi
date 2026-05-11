<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-sky-500 pt-16 pb-28 md:pt-24 md:pb-36">
      <div class="absolute inset-0 pointer-events-none overflow-hidden">
        <div class="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-violet-500/20 blur-3xl"></div>
        <div class="absolute -bottom-24 -left-24 w-[360px] h-[360px] rounded-full bg-sky-400/20 blur-3xl"></div>
        <div
          class="absolute inset-0 opacity-[0.07]"
          style="background-image: radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px); background-size: 28px 28px;"
        ></div>
      </div>

      <AppContainer>
        <div class="relative text-center max-w-3xl mx-auto space-y-6">
          <h1 class="text-5xl sm:text-6xl md:text-7xl font-black text-white leading-[1.05] tracking-tight">
            Eventos Macabi,
            <br />
            <span class="text-sky-200">en un solo lugar</span>
          </h1>
          <p class="text-indigo-100 text-lg md:text-xl leading-relaxed max-w-xl mx-auto">
            Explorá los eventos disponibles, revisá menús y traslados organizados por el centro cultural.
          </p>
        </div>
      </AppContainer>
    </section>

    <!-- Cards: float up over hero -->
    <div class="bg-slate-50">
      <AppContainer>
        <div class="-mt-16 pb-16 relative z-10">
          <ErrorState
            v-if="error"
            title="No pudimos cargar los proyectos"
            message="Hubo un problema al conectar con el servidor. Por favor, intentá nuevamente."
            @retry="refetch"
          />

          <div v-else-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <ProjectCardSkeleton v-for="i in 3" :key="i" />
          </div>

          <EmptyState
            v-else-if="data.length === 0"
            title="No hay proyectos disponibles"
            description="Todavía no hay proyectos creados. Volvé más tarde."
          />

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <ProjectCard
              v-for="project in data"
              :key="project.id"
              :project="project"
            />
          </div>
        </div>
      </AppContainer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useProjects } from '../composables/useProjects'
import AppContainer from '../components/layout/AppContainer.vue'
import ProjectCard from '../components/projects/ProjectCard.vue'
import ProjectCardSkeleton from '../components/projects/ProjectCardSkeleton.vue'
import ErrorState from '../components/shared/ErrorState.vue'
import EmptyState from '../components/shared/EmptyState.vue'

const { data, loading, error, refetch } = useProjects()

onMounted(() => {
  document.title = 'Proyectos - Macabi'
})
</script>
