<template>
  <AdminLayout>
    <RouterView />
  </AdminLayout>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import AdminLayout from '../../components/admin/AdminLayout.vue'
</script>
