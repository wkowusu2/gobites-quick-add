import { authenticatedPost } from '../auth/api'
import type { ApiResponse } from '../../types/api'

export function createCategories(restaurantId: string, categories: string[]): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/categories', { restaurantId, categories })
}

export type MenuItemPayload = { name: string; price: string; description: string; preparationTime: string; category: string }
export type MenuItemsResponse = ApiResponse<string> & { message?: string[] }

export function createMenuItems(restaurantId: string, items: MenuItemPayload[]): Promise<MenuItemsResponse> {
  return authenticatedPost<string>('/menu-items', { restaurantId, items }) as Promise<MenuItemsResponse>
}
