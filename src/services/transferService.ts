import { apiGet } from './api'
import type { Transfer, TypeTransfer } from '../types/transfer'

export async function getTransfersByProjectId(projectId: number): Promise<Transfer[]> {
  return apiGet<Transfer[]>(`/transfers/project/${projectId}`)
}

export async function getTransfersByProjectIdAndType(projectId: number, type: TypeTransfer): Promise<Transfer[]> {
  return apiGet<Transfer[]>(`/transfers/project/${projectId}/type/${type}`)
}
