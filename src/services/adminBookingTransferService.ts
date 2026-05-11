import { apiGet, apiPost, apiPut, apiDelete } from './api'
import type {
  BookingTransferResponseDto,
  BookingTransferRequestDto,
  BookingTransferUpdateDto,
} from '../types/bookingTransfer'

export function adminGetBookingTransfersByTransfer(transferId: number): Promise<BookingTransferResponseDto[]> {
  return apiGet<BookingTransferResponseDto[]>(`/booking-transfers/transfer/${transferId}`)
}

export function adminGetBookingTransfersByProjectActive(projectId: number): Promise<BookingTransferResponseDto[]> {
  return apiGet<BookingTransferResponseDto[]>(`/booking-transfers/project/${projectId}/active`)
}

export function adminGetBookingTransfersByParticipant(participantId: number): Promise<BookingTransferResponseDto[]> {
  return apiGet<BookingTransferResponseDto[]>(`/booking-transfers/participant/${participantId}`)
}

export function adminCreateBookingTransfer(body: BookingTransferRequestDto): Promise<BookingTransferResponseDto> {
  return apiPost<BookingTransferResponseDto>('/booking-transfers', body)
}

export function adminUpdateBookingTransfer(id: number, body: BookingTransferUpdateDto): Promise<BookingTransferResponseDto> {
  return apiPut<BookingTransferResponseDto>(`/booking-transfers/${id}`, body)
}

export function adminDeleteBookingTransfer(id: number): Promise<void> {
  return apiDelete(`/booking-transfers/${id}`)
}
