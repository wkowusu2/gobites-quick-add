import { useState, type SubmitEvent } from 'react'
import { Icon } from '../../components/Icon'
import { getErrorMessage } from '../auth/api'
import { GoogleMapLocationPicker } from './GoogleMapLocationPicker'
import { registerBusiness } from './api'
import './business-details.css'

type FormValues = { firstName: string; lastName: string; email: string; profilePhone: string; password: string; confirmPassword: string; legalName: string; displayName: string; businessPhone: string; address: string; landmark: string; city: string; lat: number | null; lng: number | null }
const initialValues: FormValues = { firstName: '', lastName: '', email: '', profilePhone: '', password: '', confirmPassword: '', legalName: '', displayName: '', businessPhone: '', address: '', landmark: '', city: '', lat: null, lng: null }
type FormField = keyof FormValues
type StepProps = { values: FormValues; update: <Field extends FormField>(field: Field, value: FormValues[Field]) => void }

export function BusinessDetailsForm({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1)
  const [values, setValues] = useState(initialValues)
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const update = <Field extends FormField>(field: Field, value: FormValues[Field]) => setValues((current) => ({ ...current, [field]: value }))

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    if (step < 3) { setStep((current) => current + 1); return }
    if (values.password !== values.confirmPassword) { setFormError('Passwords do not match. Please update them in Step 2.'); return }
    if (values.lat === null || values.lng === null || !values.city) { setFormError('Choose a location from the map suggestions or drag the marker to set the city.'); return }

    setIsSubmitting(true)
    try {
      const response = await registerBusiness({
        restaurantData: { legalBusinessName: values.legalName, displayName: values.displayName, phone: values.businessPhone, password: values.password, confirmPassword: values.confirmPassword, email: values.email },
        ownerData: { firstName: values.firstName, lastName: values.lastName, email: values.email, phone: values.profilePhone },
        locationData: { pickupLandmark: values.landmark, lat: values.lat, lng: values.lng, city: values.city },
      })
      if (!response.success) { setFormError(getErrorMessage(response.error, 'We could not register this business. Please try again.')); return }
      onComplete()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'We could not register this business. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return <form className="business-details-form" onSubmit={submit}>
    <div className="form-progress"><div><span>Step {step} of 3</span><small>{step === 1 ? 'Your profile' : step === 2 ? 'Your business' : 'Store location'}</small></div><b>{Math.round((step / 3) * 100)}%</b></div><div className="progress-track"><span style={{ width: `${(step / 3) * 100}%` }} /></div>
    {step === 1 && <ProfileStep values={values} update={update} />}{step === 2 && <BusinessStep values={values} update={update} />}{step === 3 && <LocationStep values={values} update={update} />}
    {formError && <p className="form-submit-error" role="alert">{formError}</p>}
    <div className="form-actions">{step > 1 && <button className="form-back" type="button" onClick={() => setStep((current) => current - 1)} disabled={isSubmitting}>Back</button>}<button className="form-continue" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving business…' : step === 3 ? 'Finish business details' : 'Continue'} <Icon name="arrow" /></button></div>
  </form>
}

function ProfileStep({ values, update }: StepProps) { return <div className="form-step"><div className="form-heading"><h2>Tell us about yourself</h2><p>This helps our team and riders identify you.</p></div><div className="form-row"><Field label="First name" value={values.firstName} onChange={(value) => update('firstName', value)} placeholder="e.g. Kwame" required /><Field label="Last name" value={values.lastName} onChange={(value) => update('lastName', value)} placeholder="e.g. Mensah" required /></div><Field label="Email address" type="email" value={values.email} onChange={(value) => update('email', value)} placeholder="name@business.com" required /><PhoneField label="Phone number" value={values.profilePhone} onChange={(value) => update('profilePhone', value)} /></div> }
function BusinessStep({ values, update }: StepProps) { return <div className="form-step"><div className="form-heading"><h2>Let’s set up your business</h2><p>Tell us about your food business.</p></div><Field label="Legal business name" value={values.legalName} onChange={(value) => update('legalName', value)} placeholder="e.g. Ama's Kitchen Ltd" required /><Field label="App display name" value={values.displayName} onChange={(value) => update('displayName', value)} placeholder="e.g. Ama's Jollof Spot" hint="This is the name customers will see on the app." required /><Field label="Restaurant email" type="email" value={values.email} onChange={() => {}} placeholder="name@business.com" hint="This matches the owner email. Change it in Step 1 if needed." required readOnly /><PhoneField label="Phone number" value={values.businessPhone} onChange={(value) => update('businessPhone', value)} /><Field label="Create password" type="password" value={values.password} onChange={(value) => update('password', value)} placeholder="Min. 8 characters" minLength={8} required /><Field label="Confirm password" type="password" value={values.confirmPassword} onChange={(value) => update('confirmPassword', value)} placeholder="Min. 8 characters" minLength={8} required /></div> }
function LocationStep({ values, update }: StepProps) { return <div className="form-step"><div className="form-heading"><h2><Icon name="store" /> Store location</h2><p>Help us find the business for pickups.</p></div><GoogleMapLocationPicker address={values.address} city={values.city} lat={values.lat} lng={values.lng} onAddressChange={(value) => update('address', value)} onLocationChange={(location) => { update('address', location.address); update('city', location.city); update('lat', location.lat); update('lng', location.lng) }} /><Field label="Pickup landmark" value={values.landmark} onChange={(value) => update('landmark', value)} placeholder="e.g. Near the Clock Tower" hint="This landmark will be visible to couriers for pickup." /></div> }

type FieldProps = { label: string; value: string; onChange: (value: string) => void; placeholder: string; type?: 'email' | 'password' | 'text'; hint?: string; required?: boolean; minLength?: number; readOnly?: boolean }
function Field({ label, value, onChange, placeholder, type = 'text', hint, required, minLength, readOnly }: FieldProps) { return <label className="field"><span>{label}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} minLength={minLength} readOnly={readOnly} />{hint && <small>{hint}</small>}</label> }
function PhoneField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <label className="field"><span>{label}</span><div className="phone-input"><b>🇬🇭 +233</b><input type="tel" inputMode="tel" value={value} onChange={(event) => onChange(event.target.value)} placeholder="20 123 4567" required /></div></label> }
