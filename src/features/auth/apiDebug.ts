import type { ApiDebugResponse } from './api'

let latestApiResponse: ApiDebugResponse | null = null
const listeners = new Set<() => void>()

export function recordApiDebugResponse(response: ApiDebugResponse) {
  latestApiResponse = response
  listeners.forEach((listener) => listener())
}

export function getLatestApiResponse() {
  return latestApiResponse
}

export function subscribeToApiResponses(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
