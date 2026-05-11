import { apiGet, apiPost, apiPut, apiDelete } from './api'
import type { ProjectResponseDto, ProjectRequestDto, ProjectUpdateDto, ParticipantResponseDto, AdminUser } from '../types/admin'
import type { Project } from '../types/project'

export async function getAdminUsers(): Promise<AdminUser[]> {
  return apiGet<AdminUser[]>('/users/admins')
}

export async function adminGetAllProjects(): Promise<Project[]> {
  return apiGet<Project[]>('/projects')
}

export async function adminGetProjectById(id: number): Promise<ProjectResponseDto> {
  return apiGet<ProjectResponseDto>(`/projects/${id}`)
}

export async function adminCreateProject(body: ProjectRequestDto): Promise<ProjectResponseDto> {
  return apiPost<ProjectResponseDto>('/projects', body)
}

export async function adminUpdateProject(id: number, body: ProjectUpdateDto): Promise<ProjectResponseDto> {
  return apiPut<ProjectResponseDto>(`/projects/${id}`, body)
}

export async function adminDeleteProject(id: number): Promise<void> {
  return apiDelete(`/projects/${id}`)
}

export async function adminGetParticipants(projectId: number): Promise<ParticipantResponseDto[]> {
  return apiGet<ParticipantResponseDto[]>(`/participants/project/${projectId}`)
}

export async function adminAssignParticipant(projectId: number, userId: number): Promise<ParticipantResponseDto> {
  return apiPost<ParticipantResponseDto>('/participants', { projectId, userId })
}

export async function adminRemoveParticipant(participantId: number): Promise<void> {
  return apiDelete(`/participants/${participantId}`)
}
