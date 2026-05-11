import { apiGet, apiPost, apiDelete } from './api'
import type { BookingMeal } from '../types/booking'
import type { TypeMenu } from '../types/menu'

export async function getBookingsByParticipant(participantId: number): Promise<BookingMeal[]> {
  return apiGet<BookingMeal[]>(`/booking-meals/participant/${participantId}`)
}

export async function createBooking(participantId: number, mealId: number, typeMenu: TypeMenu): Promise<BookingMeal> {
  return apiPost<BookingMeal>('/booking-meals', { participantId, mealId, typeMenu, active: true })
}

export async function deleteBooking(bookingId: number): Promise<void> {
  return apiDelete(`/booking-meals/${bookingId}`)
}
