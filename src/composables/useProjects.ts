import { ref, onMounted } from 'vue'
import type { Project } from '../types/project'
import { getProjects } from '../services/projectService'

export function useProjects() {
  const data = ref<Project[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  async function fetchData() {
    loading.value = true
    error.value = null
    try {
      data.value = await getProjects()
    } catch (e) {
      error.value = e as Error
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchData()
  })

  return {
    data,
    loading,
    error,
    refetch: fetchData
  }
}
