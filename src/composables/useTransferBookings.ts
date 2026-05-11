import { ref, computed, watch } from 'vue'
import type { Ref } from 'vue'
import type { BookingTransfer } from '../types/bookingTransfer'
import { getTransferBookingsByParticipant, createTransferBooking, deleteTransferBooking } from '../services/bookingTransferService'

export function useTransferBookings(participantId: Ref<number | null>) {
  const bookings = ref<BookingTransfer[]>([])
  const loadingTransferIds = ref<Set<number>>(new Set())
  const error = ref<string | null>(null)

  // transferId → bookingId
  const bookingByTransferId = computed(() => {
    const map = new Map<number, number>()
    for (const b of bookings.value) {
      map.set(b.transferId, b.id)
    }
    return map
  })

  async function fetchBookings() {
    if (participantId.value === null) return
    try {
      bookings.value = await getTransferBookingsByParticipant(participantId.value)
    } catch {
      // no bloqueamos la UI si falla la carga inicial
    }
  }

  function setLoading(transferId: number, on: boolean) {
    const next = new Set(loadingTransferIds.value)
    on ? next.add(transferId) : next.delete(transferId)
    loadingTransferIds.value = next
  }

  async function book(transferId: number) {
    if (participantId.value === null) {
      error.value = 'No estás registrado como participante. Recargá la página e intentá inscribirte nuevamente.'
      return
    }
    setLoading(transferId, true)
    error.value = null
    try {
      const booking = await createTransferBooking(participantId.value, transferId)
      bookings.value = [...bookings.value, booking]
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      setLoading(transferId, false)
    }
  }

  async function cancel(bookingId: number, transferId: number) {
    setLoading(transferId, true)
    error.value = null
    try {
      await deleteTransferBooking(bookingId)
      bookings.value = bookings.value.filter(b => b.id !== bookingId)
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      setLoading(transferId, false)
    }
  }

  watch(participantId, (id) => {
    if (id !== null) fetchBookings()
  }, { immediate: true })

  return { bookings, bookingByTransferId, loadingTransferIds, error, book, cancel }
}
