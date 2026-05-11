import { apiGet, apiPost, apiPut, apiDelete } from './api'
import type { UserResponseDto, UserRequestDto, UserUpdateDto } from '../types/user'

export function adminGetAllUsers(): Promise<UserResponseDto[]> {
  return apiGet<UserResponseDto[]>('/users')
}

export function adminGetUserById(id: number): Promise<UserResponseDto> {
  return apiGet<UserResponseDto>(`/users/${id}`)
}

export function adminGetUserByEmail(email: string): Promise<UserResponseDto> {
  return apiGet<UserResponseDto>(`/users/email/${encodeURIComponent(email)}`)
}

export function adminCreateUser(body: UserRequestDto): Promise<UserResponseDto> {
  return apiPost<UserResponseDto>('/users', body)
}

export function adminUpdateUser(id: number, body: UserUpdateDto): Promise<UserResponseDto> {
  return apiPut<UserResponseDto>(`/users/${id}`, body)
}

export function adminDeleteUser(id: number): Promise<void> {
  return apiDelete(`/users/${id}`)
}
