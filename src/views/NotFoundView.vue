<template>
  <div class="relative overflow-hidden min-h-[80vh] flex items-center justify-center px-6">
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-400/8 rounded-full blur-3xl"></div>
      <div class="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-sky-400/8 rounded-full blur-3xl"></div>
    </div>
    <div class="relative text-center space-y-6 max-w-sm">
      <div class="inline-flex items-center justify-center">
        <p class="text-[7rem] font-black bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-400 bg-clip-text text-transparent leading-none select-none">
          404
        </p>
      </div>
      <div class="space-y-2">
        <h1 class="text-2xl font-bold text-slate-900">Página no encontrada</h1>
        <p class="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">
          La página que estás buscando no existe o fue movida.
        </p>
      </div>
      <router-link
        to="/"
        class="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-sm transition-all duration-200 active:scale-[0.98] shadow-md shadow-indigo-500/20 focus-visible:ring-2 ring-indigo-500 ring-offset-2"
      >
        <ArrowLeft class="w-4 h-4" />
        Volver al inicio
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { ArrowLeft } from 'lucide-vue-next'

onMounted(() => {
  document.title = 'Página no encontrada - Macabi'
})
</script>
