import { ref, computed, watch } from 'vue'
import type { Ref } from 'vue'
import type { TypeMenu } from '../types/menu'
import type { BookingMeal } from '../types/booking'
import { getBookingsByParticipant, createBooking, deleteBooking } from '../services/bookingService'

export function useBookings(participantId: Ref<number | null>) {
  const bookings = ref<BookingMeal[]>([])
  const loadingMealIds = ref<Set<number>>(new Set())
  const error = ref<string | null>(null)

  // mealId → bookingId, para saber qué platos están reservados
  const bookingByMealId = computed(() => {
    const map = new Map<number, number>()
    for (const b of bookings.value) {
      map.set(b.mealId, b.id)
    }
    return map
  })

  async function fetchBookings() {
    if (participantId.value === null) return
    try {
      bookings.value = await getBookingsByParticipant(participantId.value)
    } catch {
      // no bloqueamos la UI si falla la carga inicial
    }
  }

  function setLoading(mealId: number, on: boolean) {
    const next = new Set(loadingMealIds.value)
    on ? next.add(mealId) : next.delete(mealId)
    loadingMealIds.value = next
  }

  async function book(mealId: number, typeMenu: TypeMenu) {
    if (participantId.value === null) {
      error.value = 'No estás registrado como participante. Recargá la página e intentá inscribirte nuevamente.'
      return
    }
    setLoading(mealId, true)
    error.value = null
    try {
      const booking = await createBooking(participantId.value, mealId, typeMenu)
      bookings.value = [...bookings.value, booking]
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      setLoading(mealId, false)
    }
  }

  async function cancel(bookingId: number, mealId: number) {
    setLoading(mealId, true)
    error.value = null
    try {
      await deleteBooking(bookingId)
      bookings.value = bookings.value.filter(b => b.id !== bookingId)
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      setLoading(mealId, false)
    }
  }

  watch(participantId, (id) => {
    if (id !== null) fetchBookings()
  }, { immediate: true })

  return { bookings, bookingByMealId, loadingMealIds, error, book, cancel }
}
