import { ref, onMounted } from 'vue'
import type { Project } from '../types/project'
import { getProjectById } from '../services/projectService'

export function useProjectDetail(projectId: number) {
  const data = ref<Project | undefined>(undefined)
  const loading = ref(false)
  const error = ref<Error | null>(null)

  async function fetchData() {
    loading.value = true
    error.value = null
    try {
      data.value = await getProjectById(projectId)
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
