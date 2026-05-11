import { apiGet } from './api'
import type { Project } from '../types/project'

export async function getProjects(): Promise<Project[]> {
  return apiGet<Project[]>('/projects')
}

export async function getProjectById(id: number): Promise<Project | undefined> {
  const projects = await getProjects()
  return projects.find(p => p.id === id)
}
