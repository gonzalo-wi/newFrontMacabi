export type TypeMenu = 'BREAKFAST' | 'LUNCH' | 'SNACK' | 'DINNER'

export interface Meal {
  id: number
  name: string
  description: string
  imageUrl: string
  clasification: string
}

export interface Menu {
  id: number
  projectId: number
  projectName: string
  date: string
  typeMenu: TypeMenu
  active: boolean
  meals: Meal[]
}

// ── Admin DTOs ──────────────────────────────────────────────────────

export interface MealRequestDto {
  name: string
  description?: string
  imageUrl?: string
  clasification?: string
}

export interface MealUpdateDto {
  name?: string
  description?: string
  imageUrl?: string
  clasification?: string
}

export interface MenuRequestDto {
  projectId: number
  date: string
  typeMenu: TypeMenu
  mealIds: number[]
}

export interface MenuUpdateDto {
  date?: string
  typeMenu?: TypeMenu
  active?: boolean
  mealIds: number[]
}
