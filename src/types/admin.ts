export interface AdminUser {
  id: number
  name: string
  firstName: string
  email: string
  role: string
}

export interface ProjectResponseDto {
  id: number
  name: string
  description: string
  date: string
  userId: number
  userName: string
  participantsCount: number
  menusCount: number
  transfersCount: number
}

export interface ProjectRequestDto {
  name: string
  description?: string
  date: string
  userId: number
}

export interface ProjectUpdateDto {
  name: string
  description?: string
  date: string
}

export interface ParticipantUser {
  id: number
  name: string
  firstName: string
  email: string
}

export interface ParticipantResponseDto {
  id: number
  project: {
    id: number
    name: string
    description: string
    date: string
    userName: string
  }
  user: ParticipantUser
}
