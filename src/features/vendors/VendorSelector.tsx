import { useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '../auth/api'
import type { SelectedVendor } from './NewVendor'
import { getRestaurants } from './api'

type Props = { activeVendor: SelectedVendor | null; onSelectVendor: (vendor: SelectedVendor) => void }

export function VendorSelector({ activeVendor, onSelectVendor }: Props) {
  const [isOpen, setIsOpen] = useState(!activeVendor)
  const [query, setQuery] = useState('')
  const [vendors, setVendors] = useState<SelectedVendor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const matches = useMemo(() => vendors.filter((vendor) => `${vendor.name} ${vendor.city} ${vendor.location}`.toLowerCase().includes(query.toLowerCase())), [query, vendors])

  useEffect(() => {
    let isCurrent = true
    async function loadRestaurants() {
      try {
        const response = await getRestaurants()
        if (!isCurrent) return
        if (!response.success) { setError(getErrorMessage(response.error, 'We could not load restaurant suggestions.')); return }
        setVendors(response.data)
      } catch (loadError) {
        if (isCurrent) setError(loadError instanceof Error ? loadError.message : 'We could not load restaurant suggestions.')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }
    void loadRestaurants()
    return () => { isCurrent = false }
  }, [])

  function select(vendor: SelectedVendor) { onSelectVendor(vendor); setIsOpen(false); setQuery('') }

  return <div className="vendor-selector"><div className="vendor-selector-label"><span>Vendor</span>{isLoading && <small>Loading suggestions…</small>}{activeVendor && <button type="button" onClick={() => setIsOpen((open) => !open)}>Change</button>}</div>{activeVendor && !isOpen ? <button className="selected-vendor" type="button" onClick={() => setIsOpen(true)}><span>{activeVendor.name}</span><small>{activeVendor.city}, {activeVendor.location}</small></button> : <div className="vendor-search"><input autoFocus={!activeVendor} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search vendor by name or location" /><div className="vendor-results">{isLoading ? <p>Loading restaurant suggestions…</p> : error ? <p className="vendor-load-error" role="alert">{error}</p> : matches.length ? matches.map((vendor) => <button type="button" key={vendor.id} onClick={() => select(vendor)}><strong>{vendor.name}</strong><small>{vendor.city}, {vendor.location}</small></button>) : <p>No matching vendors found.</p>}</div></div>}</div>
}
