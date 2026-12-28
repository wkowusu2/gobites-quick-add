import { authenticatedPost } from '../auth/api'
import type { ApiResponse } from '../../types/api'

export function createCategories(restaurantId: string, categories: string[]): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/categories', { restaurantId, categories })
}
