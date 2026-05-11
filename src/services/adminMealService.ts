import { apiGet, apiPost, apiPut, apiDelete } from './api'
import type { Meal, MealRequestDto, MealUpdateDto } from '../types/menu'

export function adminGetAllMeals(): Promise<Meal[]> {
  return apiGet<Meal[]>('/meals')
}

export function adminGetMealById(id: number): Promise<Meal> {
  return apiGet<Meal>(`/meals/${id}`)
}

export function adminCreateMeal(body: MealRequestDto): Promise<Meal> {
  return apiPost<Meal>('/meals', body)
}

export function adminUpdateMeal(id: number, body: MealUpdateDto): Promise<Meal> {
  return apiPut<Meal>(`/meals/${id}`, body)
}

export function adminDeleteMeal(id: number): Promise<void> {
  return apiDelete(`/meals/${id}`)
}
