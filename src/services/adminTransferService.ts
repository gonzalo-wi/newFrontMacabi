import { apiGet, apiPost, apiPut, apiDelete } from './api'
import type { TransferResponseDto, TransferRequestDto, TransferUpdateDto, TypeTransfer } from '../types/transfer'

export function adminGetAllTransfers(): Promise<TransferResponseDto[]> {
  return apiGet<TransferResponseDto[]>('/transfers')
}

export function adminGetTransfersByProject(projectId: number): Promise<TransferResponseDto[]> {
  return apiGet<TransferResponseDto[]>(`/transfers/project/${projectId}`)
}

export function adminGetTransfersByType(typeTransfer: TypeTransfer): Promise<TransferResponseDto[]> {
  return apiGet<TransferResponseDto[]>(`/transfers/type/${typeTransfer}`)
}

export function adminCreateTransfer(body: TransferRequestDto): Promise<TransferResponseDto> {
  return apiPost<TransferResponseDto>('/transfers', body)
}

export function adminUpdateTransfer(id: number, body: TransferUpdateDto): Promise<TransferResponseDto> {
  return apiPut<TransferResponseDto>(`/transfers/${id}`, body)
}

export function adminDeleteTransfer(id: number): Promise<void> {
  return apiDelete(`/transfers/${id}`)
}
