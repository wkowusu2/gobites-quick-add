import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { getErrorMessage } from '../auth/api'
import type { SelectedVendor } from './NewVendor'
import { registerOperatingHours, type DayOfWeek, type TimeString } from './api'
import { VendorSelector } from './VendorSelector'
import './operating-hours.css'

type Day = { id: string; dayOfWeek: DayOfWeek; label: string; isOpen: boolean; opensAt: string; closesAt: string }
const initialDays: Day[] = [
  { id: 'mon', dayOfWeek: 'MONDAY', label: 'Mon', isOpen: true, opensAt: '', closesAt: '' }, { id: 'tue', dayOfWeek: 'TUESDAY', label: 'Tue', isOpen: true, opensAt: '', closesAt: '' }, { id: 'wed', dayOfWeek: 'WEDNESDAY', label: 'Wed', isOpen: true, opensAt: '', closesAt: '' }, { id: 'thu', dayOfWeek: 'THURSDAY', label: 'Thu', isOpen: true, opensAt: '', closesAt: '' }, { id: 'fri', dayOfWeek: 'FRIDAY', label: 'Fri', isOpen: true, opensAt: '', closesAt: '' }, { id: 'sat', dayOfWeek: 'SATURDAY', label: 'Sat', isOpen: true, opensAt: '', closesAt: '' }, { id: 'sun', dayOfWeek: 'SUNDAY', label: 'Sun', isOpen: true, opensAt: '', closesAt: '' },
]

export function OperatingHoursForm({ activeVendor, onSelectVendor, onComplete, onSuccess, isLocked }: { activeVendor: SelectedVendor | null; onSelectVendor: (vendor: SelectedVendor) => void; onComplete: () => void; onSuccess: (message: string) => void; isLocked: boolean }) {
  const [days, setDays] = useState(initialDays)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const updateDay = (id: string, change: Partial<Day>) => setDays((current) => current.map((day) => day.id === id ? { ...day, ...change } : day))
  const copyMonday = () => { const monday = days[0]; setDays((current) => current.map((day, index) => index === 0 ? day : { ...day, isOpen: monday.isOpen, opensAt: monday.opensAt, closesAt: monday.closesAt })) }

  async function saveOperatingHours() {
    setError(null)
    if (isLocked) return
    if (!activeVendor) { setError('Select a restaurant before saving operating hours.'); return }
    setIsSaving(true)
    try {
      const response = await registerOperatingHours({
        restaurantId: activeVendor.id,
        operatingHours: days.map((day) => {
          const openTime = day.isOpen && day.opensAt ? day.opensAt as TimeString : null
          const closeTime = day.isOpen && day.closesAt ? day.closesAt as TimeString : null
          return { dayOfWeek: day.dayOfWeek, openTime, closeTime, isOpen: day.isOpen, isOvertime: Boolean(openTime && closeTime && closeTime < openTime) }
        }),
      })
      if (!response.success) { setError(getErrorMessage(response.error, 'We could not save operating hours. Please try again.')); return }
      onSuccess('Operating hours were added successfully.')
      onComplete()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'We could not save operating hours. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const controlsDisabled = isSaving || isLocked
  return <div className="operating-hours-form"><VendorSelector activeVendor={activeVendor} onSelectVendor={onSelectVendor} />{isLocked && <p className="registration-locked-notice" role="status">Data already exists</p>}<div className="hours-heading"><div><h2><Icon name="clock" /> Operating hours</h2><p>Set when customers can order from your store.</p></div><span>24/7</span></div><button className="copy-hours" type="button" onClick={copyMonday} disabled={controlsDisabled}>Copy Mon to All</button><div className="schedule-list">{days.map((day) => <div className={`schedule-row ${day.isOpen ? '' : 'closed'}`} key={day.id}><button className="day-switch" type="button" role="switch" aria-checked={day.isOpen} aria-label={`${day.label} is ${day.isOpen ? 'open' : 'closed'}`} onClick={() => updateDay(day.id, { isOpen: !day.isOpen })} disabled={controlsDisabled}><i /></button><strong>{day.label}</strong><input aria-label={`${day.label} opening time`} type="time" value={day.opensAt} disabled={!day.isOpen || controlsDisabled} onChange={(event) => updateDay(day.id, { opensAt: event.target.value })} /><span className="time-arrow">→</span><input aria-label={`${day.label} closing time`} type="time" value={day.closesAt} disabled={!day.isOpen || controlsDisabled} onChange={(event) => updateDay(day.id, { closesAt: event.target.value })} /></div>)}</div>{error && <p className="operating-hours-error" role="alert">{error}</p>}<button className="form-continue hours-save" type="button" onClick={saveOperatingHours} disabled={controlsDisabled}>{isSaving ? 'Saving operating hours…' : 'Save operating hours'} <Icon name="arrow" /></button></div>
}
