import type { TypeMenu } from './menu'
import type { Meal } from './menu'
import type { ParticipantSummaryDto } from './bookingTransfer'

export interface BookingMeal {
  id: number
  participantId: number
  mealId: number
  typeMenu: TypeMenu
  active: boolean
}

export interface BookingMealResponseDto {
  id: number
  participant: ParticipantSummaryDto
  meal: Meal
  typeMenu: TypeMenu
  typeBooking: 'MEAL'
  active: boolean
}

export interface BookingMealRequestDto {
  participantId: number
  mealId: number
  typeMenu: TypeMenu
  active: boolean
}

export interface BookingMealUpdateDto {
  mealId?: number
  typeMenu?: TypeMenu
  active?: boolean
}
