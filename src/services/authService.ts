import { BASE_URL, ApiError } from './api'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  id: number
  name: string
  firstName: string
  email: string
  role: 'ADMIN' | 'USER'
}

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    let message = 'Email o contraseña incorrectos'
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new ApiError(response.status, message)
  }

  return response.json()
}
