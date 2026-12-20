import { useState } from 'react'
import { Icon } from '../../components/Icon'
import type { SelectedVendor } from './NewVendor'
import { VendorSelector } from './VendorSelector'

type Day = { id: string; label: string; isOpen: boolean; opensAt: string; closesAt: string }
const initialDays: Day[] = [
  { id: 'mon', label: 'Mon', isOpen: true, opensAt: '', closesAt: '' }, { id: 'tue', label: 'Tue', isOpen: true, opensAt: '', closesAt: '' }, { id: 'wed', label: 'Wed', isOpen: true, opensAt: '', closesAt: '' }, { id: 'thu', label: 'Thu', isOpen: true, opensAt: '', closesAt: '' }, { id: 'fri', label: 'Fri', isOpen: true, opensAt: '', closesAt: '' }, { id: 'sat', label: 'Sat', isOpen: true, opensAt: '', closesAt: '' }, { id: 'sun', label: 'Sun', isOpen: true, opensAt: '', closesAt: '' },
]
export function OperatingHoursForm({ activeVendor, onSelectVendor, onComplete }: { activeVendor: SelectedVendor | null; onSelectVendor: (vendor: SelectedVendor) => void; onComplete: () => void }) {
  const [days, setDays] = useState(initialDays)
  const updateDay = (id: string, change: Partial<Day>) => setDays((current) => current.map((day) => day.id === id ? { ...day, ...change } : day))
  const copyMonday = () => { const monday = days[0]; setDays((current) => current.map((day, index) => index === 0 ? day : { ...day, isOpen: monday.isOpen, opensAt: monday.opensAt, closesAt: monday.closesAt })) }
  return <div className="operating-hours-form"><VendorSelector activeVendor={activeVendor} onSelectVendor={onSelectVendor} /><div className="hours-heading"><div><h2><Icon name="clock" /> Operating hours</h2><p>Set when customers can order from your store.</p></div><span>24/7</span></div><button className="copy-hours" type="button" onClick={copyMonday}>Copy Mon to All</button><div className="schedule-list">{days.map((day) => <div className={`schedule-row ${day.isOpen ? '' : 'closed'}`} key={day.id}><button className="day-switch" type="button" role="switch" aria-checked={day.isOpen} aria-label={`${day.label} is ${day.isOpen ? 'open' : 'closed'}`} onClick={() => updateDay(day.id, { isOpen: !day.isOpen })}><i /></button><strong>{day.label}</strong><input aria-label={`${day.label} opening time`} type="time" value={day.opensAt} disabled={!day.isOpen} onChange={(event) => updateDay(day.id, { opensAt: event.target.value })} /><span className="time-arrow">→</span><input aria-label={`${day.label} closing time`} type="time" value={day.closesAt} disabled={!day.isOpen} onChange={(event) => updateDay(day.id, { closesAt: event.target.value })} /></div>)}</div><button className="form-continue hours-save" type="button" onClick={onComplete}>Save operating hours <Icon name="arrow" /></button></div>
}
