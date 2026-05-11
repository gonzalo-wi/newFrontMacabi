import type { Project } from './project'

export type TypeTransfer = 'OUTBOUND' | 'RETURN' | 'ROUND_TRIP'

export interface Transfer {
  id: number
  project: Project
  origin: string
  destination: string
  date: string
  active: boolean
  typeTransfer: TypeTransfer
  numberOfReservations: number
  suggestedBuses: number
}

// ── Admin DTOs ──────────────────────────────────────────────────────

export interface ProjectSummaryDto {
  id: number
  name: string
  description: string
  date: string
  userName: string
}

export interface TransferResponseDto {
  id: number
  project: ProjectSummaryDto
  origin: string
  destination: string
  date: string
  active: boolean
  typeTransfer: TypeTransfer
  numberOfReservations: number
  suggestedBuses: number
}

export interface TransferRequestDto {
  projectId: number
  origin: string
  destination: string
  date: string
  active: boolean
  typeTransfer: TypeTransfer
}

export interface TransferUpdateDto {
  origin?: string
  destination?: string
  date?: string
  active?: boolean
  typeTransfer?: TypeTransfer
}
