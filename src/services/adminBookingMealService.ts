import { apiGet, apiPost, apiPut, apiDelete } from './api'
import type {
  BookingMealResponseDto,
  BookingMealRequestDto,
  BookingMealUpdateDto,
} from '../types/booking'

export function adminGetBookingMealsByProjectActive(projectId: number): Promise<BookingMealResponseDto[]> {
  return apiGet<BookingMealResponseDto[]>(`/booking-meals/project/${projectId}/active`)
}

export function adminGetBookingMealsByParticipant(participantId: number): Promise<BookingMealResponseDto[]> {
  return apiGet<BookingMealResponseDto[]>(`/booking-meals/participant/${participantId}`)
}

export function adminCreateBookingMeal(body: BookingMealRequestDto): Promise<BookingMealResponseDto> {
  return apiPost<BookingMealResponseDto>('/booking-meals', body)
}

export function adminUpdateBookingMeal(id: number, body: BookingMealUpdateDto): Promise<BookingMealResponseDto> {
  return apiPut<BookingMealResponseDto>(`/booking-meals/${id}`, body)
}

export function adminDeleteBookingMeal(id: number): Promise<void> {
  return apiDelete(`/booking-meals/${id}`)
}
