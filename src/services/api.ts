export const BASE_URL = import.meta.env.VITE_API_URL || '/api'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`)
  
  if (!response.ok) {
    throw new ApiError(response.status, `Error ${response.status}: ${response.statusText}`)
  }
  
  return response.json()
}

export async function apiPost<T>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    let message = `Error ${response.status}: ${response.statusText}`
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new ApiError(response.status, message)
  }

  return response.json()
}

export async function apiPut<T>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    let message = `Error ${response.status}: ${response.statusText}`
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new ApiError(response.status, message)
  }

  return response.json()
}

export async function apiPostEmpty<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, { method: 'POST' })

  if (!response.ok) {
    let message = `Error ${response.status}: ${response.statusText}`
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new ApiError(response.status, message)
  }

  return response.json()
}

export async function apiDelete(endpoint: string): Promise<void> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new ApiError(response.status, `Error ${response.status}: ${response.statusText}`)
  }
}
