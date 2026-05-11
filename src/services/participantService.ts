import { apiPost, apiDelete, apiGet } from './api'
import type { Participant } from '../types/participant'

export async function joinProject(projectId: number, userId: number): Promise<Participant> {
  return apiPost<Participant>('/participants', { projectId, userId })
}

export async function leaveProject(participantId: number): Promise<void> {
  return apiDelete(`/participants/${participantId}`)
}

export async function getParticipantByProjectAndUser(projectId: number, userId: number): Promise<Participant> {
  return apiGet<Participant>(`/participants/project/${projectId}/user/${userId}`)
}
