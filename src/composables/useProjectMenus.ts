import { ref, watch, onMounted } from 'vue'
import type { Ref } from 'vue'
import type { Menu, TypeMenu } from '../types/menu'
import { getMenusByProjectIdAndType } from '../services/menuService'

export function useProjectMenus(projectId: number, menuType: Ref<TypeMenu>) {
  const data = ref<Menu[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  async function fetchData() {
    loading.value = true
    error.value = null
    try {
      data.value = await getMenusByProjectIdAndType(projectId, menuType.value)
    } catch (e) {
      error.value = e as Error
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchData()
  })

  watch(menuType, () => {
    fetchData()
  })

  return {
    data,
    loading,
    error,
    refetch: fetchData
  }
}
