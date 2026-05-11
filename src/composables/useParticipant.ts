import { ref } from 'vue'
import { joinProject, leaveProject, getParticipantByProjectAndUser } from '../services/participantService'
import { ApiError } from '../services/api'

// Sin login, usamos userId fijo
const CURRENT_USER_ID = 2

function storageKey(projectId: number) {
  return `participant_${projectId}_${CURRENT_USER_ID}`
}

export function useParticipant(projectId: number) {
  const stored = localStorage.getItem(storageKey(projectId))
  const participantId = ref<number | null>(stored ? Number(stored) : null)
  const isParticipant = ref(participantId.value !== null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function join() {
    loading.value = true
    error.value = null
    try {
      const participant = await joinProject(projectId, CURRENT_USER_ID)
      participantId.value = participant.id
      isParticipant.value = true
      localStorage.setItem(storageKey(projectId), String(participant.id))
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        // Ya inscripto en el servidor — intentar recuperar el participantId
        isParticipant.value = true
        try {
          const existing = await getParticipantByProjectAndUser(projectId, CURRENT_USER_ID)
          participantId.value = existing.id
          localStorage.setItem(storageKey(projectId), String(existing.id))
        } catch {
          // El endpoint GET no existe o falló; seguimos sin participantId
        }
      } else {
        error.value = (e as Error).message
      }
    } finally {
      loading.value = false
    }
  }

  async function leave() {
    if (participantId.value === null) return
    loading.value = true
    error.value = null
    try {
      await leaveProject(participantId.value)
      localStorage.removeItem(storageKey(projectId))
      participantId.value = null
      isParticipant.value = false
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  return {
    participantId,
    isParticipant,
    loading,
    error,
    join,
    leave,
  }
}
