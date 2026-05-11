import { ref, onMounted } from 'vue'
import type { Project } from '../types/project'
import type { BookingMeal } from '../types/booking'
import type { BookingTransfer } from '../types/bookingTransfer'
import { getProjectById } from '../services/projectService'
import { getBookingsByParticipant } from '../services/bookingService'
import { getTransferBookingsByParticipant } from '../services/bookingTransferService'

const CURRENT_USER_ID = 2

export interface ProjectSummary {
  project: Project
  participantId: number
  mealBookings: BookingMeal[]
  transferBookings: BookingTransfer[]
}

function getEnrolledProjects(): { projectId: number; participantId: number }[] {
  const enrolled: { projectId: number; participantId: number }[] = []
  const pattern = new RegExp(`^participant_(\\d+)_${CURRENT_USER_ID}$`)
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key) continue
    const match = key.match(pattern)
    if (match) {
      const projectId = Number(match[1])
      const participantId = Number(localStorage.getItem(key))
      if (participantId) enrolled.push({ projectId, participantId })
    }
  }
  return enrolled
}

export function useMyDashboard() {
  const summaries = ref<ProjectSummary[]>([])
  const loading = ref(false)

  async function fetchDashboard() {
    const enrolled = getEnrolledProjects()
    if (enrolled.length === 0) return

    loading.value = true
    try {
      const results = await Promise.allSettled(
        enrolled.map(async ({ projectId, participantId }) => {
          const [projectResult, mealsResult, transfersResult] = await Promise.allSettled([
            getProjectById(projectId),
            getBookingsByParticipant(participantId),
            getTransferBookingsByParticipant(participantId),
          ])

          return {
            project: projectResult.status === 'fulfilled' ? projectResult.value : null,
            participantId,
            mealBookings: mealsResult.status === 'fulfilled' ? mealsResult.value : [],
            transferBookings: transfersResult.status === 'fulfilled' ? transfersResult.value : [],
          }
        })
      )

      summaries.value = results
        .filter(
          (r): r is PromiseFulfilledResult<{
            project: Project | undefined
            participantId: number
            mealBookings: BookingMeal[]
            transferBookings: BookingTransfer[]
          }> => r.status === 'fulfilled' && r.value.project != null
        )
        .map((r) => r.value as ProjectSummary)
    } finally {
      loading.value = false
    }
  }

  onMounted(fetchDashboard)

  return { summaries, loading }
}
