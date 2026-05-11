import type { TransferResponseDto } from './transfer'

export interface ParticipantSummaryDto {
  id: number
  name: string
  firstName: string
  email: string
  projectId: number
  projectName: string
}

export interface BookingTransfer {
  id: number
  participantId: number
  transferId: number
  active: boolean
}

export interface BookingTransferResponseDto {
  id: number
  participant: ParticipantSummaryDto
  transfer: TransferResponseDto
  typeBooking: 'TRANSFER'
  active: boolean
}

export interface BookingTransferRequestDto {
  participantId: number
  transferId: number
  active: boolean
}

export interface BookingTransferUpdateDto {
  transferId?: number
  active?: boolean
}
