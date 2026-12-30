import { authenticatedGet, authenticatedPost } from '../auth/api'
import type { ApiResponse } from '../../types/api'

export type RegisterBusinessPayload = {
  restaurantData: {
    legalBusinessName: string
    displayName: string
    phone: string
    password: string
    confirmPassword: string
    email: string
  }
  ownerData: {
    firstName: string
    lastName: string
    email: string
    phone: string
  }
  locationData: {
    pickupLandmark: string
    lat: number
    lng: number
    city: string
  }
}

export function registerBusiness(payload: RegisterBusinessPayload): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/register-business', payload)
}

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'
export type TimeString = `${number}:${number}`
export type OneOperatingHour = { dayOfWeek: DayOfWeek; openTime: TimeString | null; closeTime: TimeString | null; isOpen: boolean; isOvertime?: boolean }
export type OperatingHoursDetail = { restaurantId: string; operatingHours: OneOperatingHour[] }

export function registerOperatingHours(payload: OperatingHoursDetail): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/register-operating-hours', payload)
}

export type RestaurantStatus = 'LOCATION' | 'OPERATING_HOURS' | 'DONE'
export type Restaurant = { id: string; name: string; city: string; location: string; status: RestaurantStatus }

export function getRestaurants(): Promise<ApiResponse<Restaurant[]>> {
  return authenticatedGet<Restaurant[]>('/restaurants')
}

export type RestaurantSearchResult = { page: number; hasMore: boolean; items: Restaurant[]; limit: number }

export function searchRestaurants(searchValue: string, page = 1): Promise<ApiResponse<RestaurantSearchResult>> {
  return authenticatedGet<RestaurantSearchResult>(`/search?r=${encodeURIComponent(searchValue)}&page=${page}`)
}

export type RegisterEarningsPayload =
  | { type: 'MOBILE_MONEY'; accountName: string; network: 'MTN' | 'AIRTELTIGO' | 'TELECEL'; phone: string; userId: string; isPrimary: true }
  | { type: 'BANK'; accountName: string; accountNumber: string; bankName: string; userId: string; isPrimary: true }

export function registerEarnings(payload: RegisterEarningsPayload): Promise<ApiResponse<unknown>> {
  return authenticatedPost<unknown>('/register-earnings', payload)
}

export type RestaurantDetail = {
  operatingHours: { day: string; openTime: string | null; closeTime: string | null; opened: boolean }[]
  categories: { name: string }[]
  menuItemsList: { name: string; dp: string; ap: string; pt: number; description: string }[]
  location: { city: string; landmark: string }[]
  earnings: { acName: string; acNumber: string; type: string }[]
  ownerDetails: { ownerFullName: string; phone: string; email: string }
  restaurantDetails: { name: string; legalName: string; email: string; registrationStage: string; phone: string }
}

export function getRestaurantDetail(restaurantId: string): Promise<ApiResponse<RestaurantDetail>> {
  return authenticatedGet<RestaurantDetail>(`/restaurants/details?rid=${encodeURIComponent(restaurantId)}`)
}
