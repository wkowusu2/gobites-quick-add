import { useMemo, useState } from 'react'
import type { SelectedVendor } from './NewVendor'

const vendors: SelectedVendor[] = [
  { id: 'draft-001', name: "Ama's Jollof Spot", location: 'Osu, Accra' },
  { id: 'draft-002', name: 'The Local Kitchen', location: 'East Legon, Accra' },
  { id: 'draft-003', name: 'Buka Bistro', location: 'Adabraka, Accra' },
]
type Props = { activeVendor: SelectedVendor | null; onSelectVendor: (vendor: SelectedVendor) => void }
export function VendorSelector({ activeVendor, onSelectVendor }: Props) {
  const [isOpen, setIsOpen] = useState(!activeVendor)
  const [query, setQuery] = useState('')
  const matches = useMemo(() => vendors.filter((vendor) => `${vendor.name} ${vendor.location}`.toLowerCase().includes(query.toLowerCase())), [query])
  function select(vendor: SelectedVendor) { onSelectVendor(vendor); setIsOpen(false); setQuery('') }
  return <div className="vendor-selector"><div className="vendor-selector-label"><span>Vendor</span>{activeVendor && <button type="button" onClick={() => setIsOpen((open) => !open)}>Change</button>}</div>{activeVendor && !isOpen ? <button className="selected-vendor" type="button" onClick={() => setIsOpen(true)}><span>{activeVendor.name}</span><small>{activeVendor.location}</small></button> : <div className="vendor-search"><input autoFocus={!activeVendor} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search vendor by name or location" /><div className="vendor-results">{matches.length ? matches.map((vendor) => <button type="button" key={vendor.id} onClick={() => select(vendor)}><strong>{vendor.name}</strong><small>{vendor.location}</small></button>) : <p>No matching vendors found.</p>}</div></div>}</div>
}
