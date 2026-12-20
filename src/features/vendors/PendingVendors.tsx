import { useState } from 'react'
import { Icon } from '../../components/Icon'
import './pending-vendors.css'

type PendingVendor = { id: string; name: string; location: string; createdAt: string; initials: string; imageTone: string }
const initialVendors: PendingVendor[] = [
  { id: 'vendor-001', name: "Ama's Jollof Spot", location: 'Osu, Accra', createdAt: 'Today, 10:42 AM', initials: 'AJ', imageTone: 'orange' },
  { id: 'vendor-002', name: 'The Local Kitchen', location: 'East Legon, Accra', createdAt: 'Yesterday, 3:18 PM', initials: 'TL', imageTone: 'green' },
  { id: 'vendor-003', name: 'Buka Bistro', location: 'Adabraka, Accra', createdAt: '16 Dec 2026, 11:09 AM', initials: 'BB', imageTone: 'purple' },
]

export function PendingVendors() {
  const [vendors, setVendors] = useState(initialVendors)
  const [lastAction, setLastAction] = useState<string | null>(null)
  function reviewVendor(vendor: PendingVendor, action: 'approved' | 'rejected') { setVendors((current) => current.filter(({ id }) => id !== vendor.id)); setLastAction(`${vendor.name} was ${action}.`) }
  return <div className="pending-vendors-page"><header className="pending-header"><div><p className="eyebrow">Vendor onboarding</p><h1>Pending vendors</h1><p className="subtitle">Review and approve restaurants ready to join GoBites.</p></div><span className="pending-total">{vendors.length} pending</span></header>{lastAction && <p className="review-notice" role="status">{lastAction}</p>}{vendors.length ? <section className="pending-list" aria-label="Pending vendor reviews">{vendors.map((vendor) => <article className="pending-card" key={vendor.id}><div className={`vendor-image ${vendor.imageTone}`} aria-label={`${vendor.name} image placeholder`}>{vendor.initials}</div><div className="vendor-details"><h2>{vendor.name}</h2><p><Icon name="store" /> {vendor.location}</p><small>Created {vendor.createdAt}</small></div><div className="review-actions"><button className="reject-button" type="button" onClick={() => reviewVendor(vendor, 'rejected')}>Reject</button><button className="approve-button" type="button" onClick={() => reviewVendor(vendor, 'approved')}><Icon name="check" /> Approve</button></div></article>)}</section> : <section className="empty-pending"><span><Icon name="check" /></span><h2>All caught up</h2><p>There are no vendors waiting for review.</p></section>}</div>
}
