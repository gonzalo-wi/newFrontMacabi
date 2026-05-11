import { ref, watch, onMounted } from 'vue'
import type { Ref } from 'vue'
import type { Transfer, TypeTransfer } from '../types/transfer'
import { getTransfersByProjectIdAndType } from '../services/transferService'

export function useProjectTransfers(projectId: number, transferType: Ref<TypeTransfer>) {
  const data = ref<Transfer[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  async function fetchData() {
    loading.value = true
    error.value = null
    try {
      data.value = await getTransfersByProjectIdAndType(projectId, transferType.value)
    } catch (e) {
      error.value = e as Error
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    fetchData()
  })

  watch(transferType, () => {
    fetchData()
  })

  return {
    data,
    loading,
    error,
    refetch: fetchData
  }
}
