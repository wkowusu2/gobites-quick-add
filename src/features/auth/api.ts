export type ApiError = string | { message: string }
export type ApiSuccess<T> = { success: true; data: T; error: null }
export type ApiFailure = { success: false; data: null; error: ApiError }
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure
export type ApiDebugResponse = { endpoint: string; status: number | null; response: unknown; receivedAt: string }
export type LoginData = { accessToken: string }

const apiBaseUrl = import.meta.env.VITE_PUBLIC_API_BASE_URL?.replace(/\/$/, '')

async function post<T>(endpointPath: string, body: Record<string, string>): Promise<{ apiResponse: ApiResponse<T>; debug: ApiDebugResponse }> {
  if (!apiBaseUrl) throw new Error('VITE_PUBLIC_API_BASE_URL is not configured.')
  const endpoint = `${apiBaseUrl}${endpointPath}`
  const response = await fetch(endpoint, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const responseBody: unknown = await response.json().catch(() => ({ error: 'The server returned an invalid JSON response.' }))
  const apiResponse = responseBody as ApiResponse<T>
  return { apiResponse, debug: { endpoint, status: response.status, response: responseBody, receivedAt: new Date().toLocaleTimeString() } }
}

export function sendOtp(phone: string) { return post<null>('/send-otp', { phone }) }
export function login(phone: string, otp: string) { return post<LoginData>('/login', { phone, otp }) }

export function getErrorMessage(error: ApiError, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') return error.message
  return fallback
}
