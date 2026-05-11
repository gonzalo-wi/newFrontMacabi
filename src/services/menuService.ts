import { apiGet } from './api'
import type { Menu, TypeMenu } from '../types/menu'

export async function getMenusByProjectId(projectId: number): Promise<Menu[]> {
  return apiGet<Menu[]>(`/menus/project/${projectId}`)
}

export async function getMenusByProjectIdAndType(projectId: number, type: TypeMenu): Promise<Menu[]> {
  return apiGet<Menu[]>(`/menus/project/${projectId}/type/${type}`)
}
