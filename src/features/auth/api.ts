import { clearSession, getAccessToken, getAuthHeaders, startSession } from './session'
import { recordApiDebugResponse } from './apiDebug'
import type { ApiError, ApiResponse } from '../../types/api'

export type ApiDebugResponse = { endpoint: string; status: number | null; response: unknown; receivedAt: string }
export type AccessTokenData = { accessToken: string }
export type RefreshTokenData = { access_token: string }
export type LoginData = AccessTokenData

const apiBaseUrl = import.meta.env.VITE_PUBLIC_API_BASE_URL?.replace(/\/$/, '')
let refreshPromise: Promise<string | null> | null = null

function getEndpoint(endpointPath: string) {
  if (!apiBaseUrl) throw new Error('VITE_PUBLIC_API_BASE_URL is not configured.')
  return `${apiBaseUrl}${endpointPath}`
}

async function parseApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const responseBody: unknown = await response.json().catch(() => ({ error: 'The server returned an invalid JSON response.' }))
  return responseBody as ApiResponse<T>
}

async function post<T>(endpointPath: string, body: Record<string, string>): Promise<{ apiResponse: ApiResponse<T>; debug: ApiDebugResponse }> {
  const endpoint = getEndpoint(endpointPath)
  const response = await fetch(endpoint, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const responseBody: unknown = await response.clone().json().catch(() => ({ error: 'The server returned an invalid JSON response.' }))
  const apiResponse = await parseApiResponse<T>(response)
  const debug = { endpoint, status: response.status, response: responseBody, receivedAt: new Date().toLocaleTimeString() }
  recordApiDebugResponse(debug)
  return { apiResponse, debug }
}

export function sendOtp(phone: string) { return post<null>('/send-otp', { phone }) }
export function login(phone: string, otp: string) { return post<LoginData>('/login', { phone, otp }) }

async function refreshAccessToken() {
  const expiredAccessToken = getAccessToken()
  if (!expiredAccessToken) return null

  if (!refreshPromise) {
    refreshPromise = post<RefreshTokenData>('/refresh', { access_token: expiredAccessToken })
      .then(({ apiResponse }) => {
        if (!apiResponse.success || !apiResponse.data.access_token) {
          clearSession()
          return null
        }
        startSession(apiResponse.data.access_token)
        return apiResponse.data.access_token
      })
      .catch(() => {
        clearSession()
        return null
      })
      .finally(() => { refreshPromise = null })
  }

  return refreshPromise
}

async function authenticatedRequest(endpointPath: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  Object.entries(getAuthHeaders()).forEach(([name, value]) => headers.set(name, value))
  const endpoint = getEndpoint(endpointPath)
  const response = await fetch(endpoint, { ...init, credentials: 'include', headers })
  const responseBody: unknown = await response.clone().json().catch(() => ({ error: 'The server returned an invalid JSON response.' }))
  recordApiDebugResponse({ endpoint, status: response.status, response: responseBody, receivedAt: new Date().toLocaleTimeString() })
  return response
}

export async function authenticatedFetch(endpointPath: string, init: RequestInit = {}) {
  const response = await authenticatedRequest(endpointPath, init)
  if (response.status !== 401) return response

  const accessToken = await refreshAccessToken()
  if (!accessToken) return response

  return authenticatedRequest(endpointPath, init)
}

export async function authenticatedPost<T>(endpointPath: string, body: unknown) {
  const response = await authenticatedFetch(endpointPath, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  return parseApiResponse<T>(response)
}

export async function authenticatedGet<T>(endpointPath: string) {
  const response = await authenticatedFetch(endpointPath)
  return parseApiResponse<T>(response)
}

export async function logout() {
  const response = await authenticatedFetch('/logout', { method: 'POST' })
  return parseApiResponse<unknown>(response)
}

export function getErrorMessage(error: ApiError, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') return error.message
  return fallback
}
