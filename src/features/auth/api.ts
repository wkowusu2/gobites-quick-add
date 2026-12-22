export type ApiResponse = { success: boolean; error: unknown; data: unknown }
export type ApiDebugResponse = { endpoint: string; status: number | null; response: unknown; receivedAt: string }

const apiBaseUrl = import.meta.env.VITE_PUBLIC_API_BASE_URL?.replace(/\/$/, '')

async function post(endpointPath: string, body: Record<string, string>): Promise<{ apiResponse: ApiResponse; debug: ApiDebugResponse }> {
  if (!apiBaseUrl) throw new Error('VITE_PUBLIC_API_BASE_URL is not configured.')
  const endpoint = `${apiBaseUrl}${endpointPath}`
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const responseBody: unknown = await response.json().catch(() => ({ error: 'The server returned an invalid JSON response.' }))
  const apiResponse = responseBody as ApiResponse
  return { apiResponse, debug: { endpoint, status: response.status, response: responseBody, receivedAt: new Date().toLocaleTimeString() } }
}

export function sendOtp(phone: string) { return post('/send-otp', { phone }) }
export function login(phone: string, otp: string) { return post('/login', { phone, otp }) }

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') return error.message
  return fallback
}
