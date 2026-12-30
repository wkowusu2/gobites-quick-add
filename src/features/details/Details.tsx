import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icon'
import { getErrorMessage } from '../auth/api'
import type { SelectedVendor } from '../vendors/NewVendor'
import { getRestaurantDetail, type RestaurantDetail } from '../vendors/api'
import { VendorSelector } from '../vendors/VendorSelector'
import './details.css'

type DetailSection = 'categories' | 'menu-items' | 'operating-hours' | 'business-info' | 'earnings-details' | 'owner-details' | null
const detailCards: { id: Exclude<DetailSection, null>; title: string; description: string; icon: 'menu' | 'clock' | 'store' | 'check' }[] = [
  { id: 'categories', title: 'Categories', description: 'View menu categories.', icon: 'menu' },
  { id: 'menu-items', title: 'Menu items', description: 'View restaurant menu items.', icon: 'menu' },
  { id: 'operating-hours', title: 'Operating hours', description: 'View opening hours by day.', icon: 'clock' },
  { id: 'business-info', title: 'Business Info', description: 'View restaurant registration data.', icon: 'store' },
  { id: 'earnings-details', title: 'Earnings Details', description: 'View payment account details.', icon: 'check' },
  { id: 'owner-details', title: 'Owner details', description: 'View restaurant owner details.', icon: 'store' },
]

function formatTime(time: string | null) { return time ? time.slice(0, 5) : 'Closed' }

export function Details() {
  const [selectedRestaurant, setSelectedRestaurant] = useState<SelectedVendor | null>(null)
  const [details, setDetails] = useState<RestaurantDetail | null>(null)
  const [activeSection, setActiveSection] = useState<DetailSection>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  function selectRestaurant(restaurant: SelectedVendor) {
    setSelectedRestaurant(restaurant)
    setDetails(null)
    setError(null)
    setIsLoading(true)
  }

  useEffect(() => {
    if (!selectedRestaurant) return
    const restaurantId = selectedRestaurant.id
    let isCurrent = true
    async function loadDetails() {
      try {
        const response = await getRestaurantDetail(restaurantId)
        if (!isCurrent) return
        if (!response.success) { setError(getErrorMessage(response.error, 'We could not load this restaurant’s details.')); return }
        setDetails(response.data)
      } catch (loadError) {
        if (isCurrent) setError(loadError instanceof Error ? loadError.message : 'We could not load this restaurant’s details.')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }
    void loadDetails()
    return () => { isCurrent = false }
  }, [selectedRestaurant])

  const location = details?.location[0]
  return <><header className="details-header"><div><p className="eyebrow">Restaurant details</p><h1>View restaurant data</h1><p className="subtitle">Select a restaurant to inspect its onboarding and menu information.</p></div></header><section className="details-selector"><VendorSelector activeVendor={selectedRestaurant} onSelectVendor={selectRestaurant} /></section>{isLoading && <p className="details-loading" role="status">Loading restaurant details…</p>}{error && <p className="details-error" role="alert">{error}</p>}{details && <><section className="restaurant-summary" aria-label="Restaurant summary"><div><span>Name</span><strong>{details.restaurantDetails.name}</strong></div><div><span>Status</span><strong>{details.restaurantDetails.registrationStage}</strong></div><div><span>Location</span><strong>{location?.city ?? 'Not provided'}</strong></div><div><span>Landmark</span><strong>{location?.landmark ?? 'Not provided'}</strong></div></section><section className="details-card-grid" aria-label="Restaurant detail sections">{detailCards.map((card) => <button className="details-card" key={card.id} type="button" onClick={() => setActiveSection(card.id)}><span><Icon name={card.icon} /></span><strong>{card.title}</strong><small>{card.description}</small><Icon name="arrow" /></button>)}</section></>}{activeSection && details && <DetailsModal section={activeSection} details={details} onClose={() => setActiveSection(null)} />}</>
}

function DetailsModal({ section, details, onClose }: { section: Exclude<DetailSection, null>; details: RestaurantDetail; onClose: () => void }) {
  const title = detailCards.find((card) => card.id === section)?.title ?? 'Details'
  return <div className="details-modal-backdrop" role="presentation" onMouseDown={onClose}><section className="details-modal" role="dialog" aria-modal="true" aria-labelledby="details-modal-title" onMouseDown={(event) => event.stopPropagation()}><button className="details-modal-close" type="button" onClick={onClose} aria-label="Close details">×</button><p className="eyebrow">Restaurant details</p><h2 id="details-modal-title">{title}</h2><DetailContent section={section} details={details} /></section></div>
}

function DetailContent({ section, details }: { section: Exclude<DetailSection, null>; details: RestaurantDetail }) {
  if (section === 'categories') return <MiniCardGrid>{details.categories.map((category, index) => <article key={`${category.name}-${index}`}><strong>{category.name}</strong><small>Menu category</small></article>)}</MiniCardGrid>
  if (section === 'menu-items') return <MiniCardGrid>{details.menuItemsList.map((item, index) => <article key={`${item.name}-${index}`}><strong>{item.name}</strong><p>{item.description}</p><small>Display: GH₵{item.dp} · Actual: GH₵{item.ap}</small><em>Preparation: {item.pt} minutes</em></article>)}</MiniCardGrid>
  if (section === 'operating-hours') return <MiniCardGrid>{details.operatingHours.map((hour) => <article key={hour.day}><strong>{hour.day}</strong><p>{hour.opened ? `${formatTime(hour.openTime)} – ${formatTime(hour.closeTime)}` : 'Closed'}</p><small>{hour.opened ? 'Open for orders' : 'Not accepting orders'}</small></article>)}</MiniCardGrid>
  if (section === 'business-info') return <MiniCardGrid><InfoCard label="Restaurant name" value={details.restaurantDetails.name} /><InfoCard label="Legal business name" value={details.restaurantDetails.legalName} /><InfoCard label="Email" value={details.restaurantDetails.email} /><InfoCard label="Phone" value={details.restaurantDetails.phone} /><InfoCard label="Registration stage" value={details.restaurantDetails.registrationStage} /></MiniCardGrid>
  if (section === 'earnings-details') return <MiniCardGrid>{details.earnings.map((earning, index) => <article key={`${earning.acNumber}-${index}`}><strong>{earning.type}</strong><p>{earning.acName}</p><small>Account: {earning.acNumber}</small></article>)}</MiniCardGrid>
  return <MiniCardGrid><InfoCard label="Owner full name" value={details.ownerDetails.ownerFullName} /><InfoCard label="Phone" value={details.ownerDetails.phone} /><InfoCard label="Email" value={details.ownerDetails.email} /></MiniCardGrid>
}

function MiniCardGrid({ children }: { children: React.ReactNode }) { const hasContent = Array.isArray(children) ? children.length > 0 : Boolean(children); return <div className="details-mini-card-grid">{hasContent ? children : <p className="details-empty">No data available.</p>}</div> }
function InfoCard({ label, value }: { label: string; value: string }) { return <article><small>{label}</small><strong>{value || 'Not provided'}</strong></article> }
