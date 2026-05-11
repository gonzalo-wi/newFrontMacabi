import { apiGet, apiPost, apiDelete } from './api'
import type { BookingTransfer } from '../types/bookingTransfer'

export async function getTransferBookingsByParticipant(participantId: number): Promise<BookingTransfer[]> {
  return apiGet<BookingTransfer[]>(`/booking-transfers/participant/${participantId}`)
}

export async function createTransferBooking(participantId: number, transferId: number): Promise<BookingTransfer> {
  return apiPost<BookingTransfer>('/booking-transfers/participant', { participantId, transferId, active: true })
}

export async function deleteTransferBooking(bookingId: number): Promise<void> {
  return apiDelete(`/booking-transfers/${bookingId}`)
}
