import type { ApiDebugResponse } from './api'

export function ApiResponseCard({ response }: { response: ApiDebugResponse | null }) {
  if (import.meta.env.VITE_SHOW_API_RESPONSE !== 'true') return null
  return <aside className="api-response-card" aria-live="polite"><div><strong>Development API response</strong><span>{response ? `Received ${response.receivedAt}` : 'Awaiting a request'}</span></div>{response ? <><p><b>POST</b> {response.endpoint}</p><p><b>Status</b> {response.status ?? 'Network error'}</p><pre>{JSON.stringify(response.response, null, 2)}</pre></> : <p>Send a verification code to inspect the server response here.</p>}</aside>
}
