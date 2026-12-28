import { authenticatedPost } from '../auth/api'
import type { ApiResponse } from '../../types/api'

export function createCategories(restaurantId: string, categories: string[]): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/categories', { restaurantId, categories })
}

export type MenuItemPayload = { name: string; price: string; description: string; preparationTime: string; category: string }

export function createMenuItems(restaurantId: string, items: MenuItemPayload[]): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/menu-items', { restaurantId, items })
}
