import { authenticatedPost } from '../auth/api'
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
