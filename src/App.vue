<template>
  <div :class="['antialiased', $route.path.startsWith('/admin') ? '' : 'min-h-screen bg-slate-50']">
    <AppHeader v-if="$route.name !== 'login' && !$route.path.startsWith('/admin')" />
    <main>
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <AppToast v-if="$route.name !== 'login'" />
  </div>
</template>

<script setup lang="ts">
import AppHeader from './components/layout/AppHeader.vue'
import AppToast from './components/shared/AppToast.vue'
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
