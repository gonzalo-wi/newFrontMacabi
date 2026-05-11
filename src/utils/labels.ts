import type { TypeMenu, TypeTransfer } from '../types/menu'

export const typeMenuLabels: Record<TypeMenu | string, string> = {
  BREAKFAST: 'Desayuno',
  LUNCH: 'Almuerzo',
  SNACK: 'Merienda',
  DINNER: 'Cena'
}

export const typeTransferLabels: Record<TypeTransfer | string, string> = {
  OUTBOUND: 'Ida',
  RETURN: 'Vuelta',
  ROUND_TRIP: 'Ida y vuelta'
}

export const typeMenuColors: Record<TypeMenu | string, string> = {
  BREAKFAST: 'bg-amber-100 text-amber-800 border-amber-200',
  LUNCH: 'bg-orange-100 text-orange-800 border-orange-200',
  SNACK: 'bg-pink-100 text-pink-800 border-pink-200',
  DINNER: 'bg-indigo-100 text-indigo-800 border-indigo-200'
}

export const typeTransferColors: Record<TypeTransfer | string, string> = {
  OUTBOUND: 'bg-sky-100 text-sky-800 border-sky-200',
  RETURN: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ROUND_TRIP: 'bg-violet-100 text-violet-800 border-violet-200'
}
