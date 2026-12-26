export type AuthSession = { accessToken: string }

let session: AuthSession | null = null
const listeners = new Set<() => void>()

function notifyListeners() {
  listeners.forEach((listener) => listener())
}

export function startSession(accessToken: string) {
  session = { accessToken }
  notifyListeners()
}

export function clearSession() {
  session = null
  notifyListeners()
}

export function getSession() {
  return session
}

export function getAccessToken() {
  return session?.accessToken ?? null
}

export function getAuthHeaders(): Record<string, string> {
  const accessToken = getAccessToken()
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
}

export function subscribeToSession(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
