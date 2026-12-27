import { useEffect, useState } from 'react'
import { Icon, type IconName } from '../../components/Icon'
import { BusinessDetailsForm } from './BusinessDetailsForm'
import { OperatingHoursForm } from './OperatingHoursForm'
import { EarningsDetailsForm } from './EarningsDetailsForm'
import type { Restaurant } from './api'
import './new-vendor.css'
import './toast.css'

type VendorStage = { id: 'business' | 'hours' | 'earnings'; number: string; title: string; description: string; icon: IconName }
export type SelectedVendor = Restaurant
const stages: VendorStage[] = [
  { id: 'business', number: '01', title: 'Business details', description: 'Tell us about the restaurant and its location.', icon: 'store' },
  { id: 'hours', number: '02', title: 'Operating hours', description: 'Set the days and times the business is open.', icon: 'clock' },
  { id: 'earnings', number: '03', title: 'Earnings details', description: 'Add payout and commission information.', icon: 'check' },
]

export function NewVendor() {
  const [selectedStage, setSelectedStage] = useState<VendorStage | null>(null)
  const [activeVendor, setActiveVendor] = useState<SelectedVendor | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelectedStage(null) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])
  useEffect(() => {
    if (!successMessage) return
    const timeout = window.setTimeout(() => setSuccessMessage(null), 4000)
    return () => window.clearTimeout(timeout)
  }, [successMessage])

  return <><header className="new-vendor-header"><div><p className="eyebrow">Vendor onboarding</p><h1>Add a new vendor</h1><p className="subtitle">Complete each stage to get a restaurant ready for GoBites.</p></div></header><section className="stage-grid" aria-label="Vendor registration stages">{stages.map((stage) => <button className="stage-card" key={stage.id} type="button" onClick={() => setSelectedStage(stage)}><span className="stage-number">{stage.number}</span><span className="stage-icon"><Icon name={stage.icon} /></span><span className="stage-content"><strong>{stage.title}</strong><small>{stage.description}</small></span><Icon name="arrow" /></button>)}</section>{selectedStage && <StageModal stage={selectedStage} activeVendor={activeVendor} onSelectVendor={setActiveVendor} onClose={() => setSelectedStage(null)} onSuccess={() => setSuccessMessage('Operating hours were added successfully.')} />}{successMessage && <aside className="success-toast" role="status">{successMessage}</aside>}</>
}

function StageModal({ stage, activeVendor, onSelectVendor, onClose, onSuccess }: { stage: VendorStage; activeVendor: SelectedVendor | null; onSelectVendor: (vendor: SelectedVendor) => void; onClose: () => void; onSuccess: () => void }) {
  const isFormStage = stage.id === 'business' || stage.id === 'hours' || stage.id === 'earnings'
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><section className={`stage-modal ${isFormStage ? 'business-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="stage-modal-title" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={onClose} aria-label="Close modal">×</button>{stage.id === 'business' ? <BusinessDetailsForm onComplete={onClose} /> : stage.id === 'hours' ? <OperatingHoursForm activeVendor={activeVendor} onSelectVendor={onSelectVendor} onComplete={onClose} onSuccess={onSuccess} /> : stage.id === 'earnings' ? <EarningsDetailsForm activeVendor={activeVendor} onSelectVendor={onSelectVendor} onComplete={onClose} /> : <><span className="modal-icon"><Icon name={stage.icon} /></span><p className="eyebrow">Stage {stage.number}</p><h2 id="stage-modal-title">{stage.title}</h2><p>{stage.description}</p><div className="modal-placeholder">The {stage.title.toLowerCase()} form will go here.</div></>}</section></div>
}
