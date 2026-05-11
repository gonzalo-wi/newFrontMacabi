import { apiGet, apiPost, apiPut, apiDelete } from './api'
import type { Menu, TypeMenu, MenuRequestDto, MenuUpdateDto } from '../types/menu'

export function adminGetAllMenus(): Promise<Menu[]> {
  return apiGet<Menu[]>('/menus')
}

export function adminGetMenuById(id: number): Promise<Menu> {
  return apiGet<Menu>(`/menus/${id}`)
}

export function adminGetMenusByProject(projectId: number): Promise<Menu[]> {
  return apiGet<Menu[]>(`/menus/project/${projectId}`)
}

export function adminGetMenusByType(typeMenu: TypeMenu): Promise<Menu[]> {
  return apiGet<Menu[]>(`/menus/type/${typeMenu}`)
}

export function adminCreateMenu(body: MenuRequestDto): Promise<Menu> {
  return apiPost<Menu>('/menus', body)
}

export function adminUpdateMenu(id: number, body: MenuUpdateDto): Promise<Menu> {
  return apiPut<Menu>(`/menus/${id}`, body)
}

export function adminDeleteMenu(id: number): Promise<void> {
  return apiDelete(`/menus/${id}`)
}
