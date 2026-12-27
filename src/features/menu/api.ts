import { authenticatedPost } from '../auth/api'
import type { ApiResponse } from '../../types/api'

export function createCategories(categories: string[]): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/categories', { categories })
}
