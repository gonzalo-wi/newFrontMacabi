export type Role = 'ADMIN' | 'USER'

export interface UserResponseDto {
  id: number
  name: string
  firstName: string
  email: string
  role: Role
}

export interface UserRequestDto {
  name: string
  firstName: string
  email: string
  password: string
  role: Role
}

export interface UserUpdateDto {
  name?: string
  firstName?: string
  email?: string
  password?: string
  role?: Role
}
