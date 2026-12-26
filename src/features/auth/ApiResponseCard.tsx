import { useSyncExternalStore } from 'react'
import type { ApiDebugResponse } from './api'
import { getLatestApiResponse, subscribeToApiResponses } from './apiDebug'

export function ApiResponseCard({ response: suppliedResponse }: { response?: ApiDebugResponse | null }) {
  const latestResponse = useSyncExternalStore(subscribeToApiResponses, getLatestApiResponse, getLatestApiResponse)
  const response = suppliedResponse === undefined ? latestResponse : suppliedResponse
  if (import.meta.env.VITE_SHOW_API_RESPONSE !== 'true') return null
  return <aside className="api-response-card" aria-live="polite"><div><strong>Development API response</strong><span>{response ? `Received ${response.receivedAt}` : 'Awaiting a request'}</span></div>{response ? <><p><b>POST</b> {response.endpoint}</p><p><b>Status</b> {response.status ?? 'Network error'}</p><pre>{JSON.stringify(response.response, null, 2)}</pre></> : <p>Send a verification code to inspect the server response here.</p>}</aside>
}
