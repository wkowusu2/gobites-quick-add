import { useState, type SubmitEvent } from 'react'
import { Icon } from '../../components/Icon'
import { getErrorMessage } from '../auth/api'
import type { SelectedVendor } from './NewVendor'
import { registerEarnings } from './api'
import { VendorSelector } from './VendorSelector'
import './earnings-details.css'

type PaymentMethod = 'mobile-money' | 'bank-transfer'
type Network = 'MTN' | 'AIRTELTIGO' | 'TELECEL' | ''

export function EarningsDetailsForm({ activeVendor, onSelectVendor, onComplete, onSuccess, isLocked }: { activeVendor: SelectedVendor | null; onSelectVendor: (vendor: SelectedVendor) => void; onComplete: () => void; onSuccess: (message: string) => void; isLocked: boolean }) {
  const [method, setMethod] = useState<PaymentMethod>('mobile-money')
  const [network, setNetwork] = useState<Network>('')
  const [phone, setPhone] = useState('')
  const [accountName, setAccountName] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (isLocked) return
    if (!activeVendor) { setError('Select a restaurant before saving payment details.'); return }

    const cleanAccountName = accountName.trim()
    if (!cleanAccountName) { setError('Enter the account name.'); return }

    let payload
    if (method === 'mobile-money') {
      const phoneDigits = phone.replace(/\D/g, '')
      const normalizedPhone = phoneDigits.length === 9 ? `0${phoneDigits}` : phoneDigits
      if (!network) { setError('Select a Mobile Money network.'); return }
      if (normalizedPhone.length !== 10) { setError('Enter a valid 9- or 10-digit Mobile Money number.'); return }
      payload = { type: 'MOBILE_MONEY' as const, userId: activeVendor.id, isPrimary: true as const, accountName: cleanAccountName, network, phone: normalizedPhone }
    } else {
      if (!bankName) { setError('Select a bank.'); return }
      if (!accountNumber.trim()) { setError('Enter the account number.'); return }
      payload = { type: 'BANK' as const, userId: activeVendor.id, isPrimary: true as const, accountName: cleanAccountName, bankName, accountNumber: accountNumber.trim() }
    }

    setIsSaving(true)
    try {
      const response = await registerEarnings(payload)
      if (!response.success) { setError(getErrorMessage(response.error, 'We could not save payment details. Please try again.')); return }
      onSuccess('Payment details were added successfully.')
      onComplete()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not save payment details. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const controlsDisabled = isSaving || isLocked
  return <form className="earnings-form" onSubmit={submit}><VendorSelector activeVendor={activeVendor} onSelectVendor={onSelectVendor} />{isLocked && <p className="registration-locked-notice" role="status">Data already exists</p>}<div className="payment-modal-heading"><p className="eyebrow">Payment details</p><h2>Receive your earnings</h2><p>Choose how you’d like to receive payments from GoBites.</p></div><div className="payment-methods"><MethodButton active={method === 'mobile-money'} label="Mobile Money" onClick={() => setMethod('mobile-money')} disabled={controlsDisabled} /><MethodButton active={method === 'bank-transfer'} label="Bank Transfer" onClick={() => setMethod('bank-transfer')} disabled={controlsDisabled} /></div>{method === 'mobile-money' ? <MobileMoneyFields network={network} phone={phone} accountName={accountName} onNetworkChange={setNetwork} onPhoneChange={setPhone} onAccountNameChange={setAccountName} disabled={controlsDisabled} /> : <BankFields bankName={bankName} accountNumber={accountNumber} accountName={accountName} onBankNameChange={setBankName} onAccountNumberChange={setAccountNumber} onAccountNameChange={setAccountName} disabled={controlsDisabled} />}{error && <p className="earnings-error" role="alert">{error}</p>}<SecureNotice /><button className="form-continue payment-save" type="submit" disabled={controlsDisabled}>{isSaving ? 'Saving payment details…' : 'Save payment details'} <Icon name="arrow" /></button></form>
}

function MethodButton({ active, label, onClick, disabled }: { active: boolean; label: string; onClick: () => void; disabled: boolean }) { return <button className={`payment-method ${active ? 'selected' : ''}`} type="button" onClick={onClick} disabled={disabled}><span>{label === 'Mobile Money' ? '▯' : '▤'}</span>{label}{active && <b>✓</b>}</button> }
function MobileMoneyFields({ network, phone, accountName, onNetworkChange, onPhoneChange, onAccountNameChange, disabled }: { network: Network; phone: string; accountName: string; onNetworkChange: (network: Network) => void; onPhoneChange: (phone: string) => void; onAccountNameChange: (name: string) => void; disabled: boolean }) { return <div className="payment-fields"><label className="field"><span>Select network</span><select value={network} onChange={(event) => onNetworkChange(event.target.value as Network)} disabled={disabled} required><option value="" disabled>Select network</option><option value="MTN">MTN Mobile Money</option><option value="TELECEL">Telecel Cash</option><option value="AIRTELTIGO">AirtelTigo Money</option></select></label><PhoneField value={phone} onChange={onPhoneChange} disabled={disabled} /><TextField label="Account name" value={accountName} onChange={onAccountNameChange} placeholder="Full name on account" hint="Must match the name registered with this number" disabled={disabled} /></div> }
function BankFields({ bankName, accountNumber, accountName, onBankNameChange, onAccountNumberChange, onAccountNameChange, disabled }: { bankName: string; accountNumber: string; accountName: string; onBankNameChange: (name: string) => void; onAccountNumberChange: (number: string) => void; onAccountNameChange: (name: string) => void; disabled: boolean }) { return <div className="payment-fields"><label className="field"><span>Bank name</span><select value={bankName} onChange={(event) => onBankNameChange(event.target.value)} disabled={disabled} required><option value="" disabled>Select bank</option><option>GCB Bank</option><option>Ecobank Ghana</option><option>Absa Bank Ghana</option><option>Fidelity Bank</option></select></label><TextField label="Account number" value={accountNumber} onChange={onAccountNumberChange} placeholder="Enter account number" disabled={disabled} /><TextField label="Account name" value={accountName} onChange={onAccountNameChange} placeholder="Full name on account" hint="Must match the name registered with your bank" disabled={disabled} /></div> }
function PhoneField({ value, onChange, disabled }: { value: string; onChange: (phone: string) => void; disabled: boolean }) { return <label className="field"><span>Phone number</span><div className="phone-input"><b>🇬🇭 +233</b><input type="tel" inputMode="numeric" value={value} onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="334555555" maxLength={10} disabled={disabled} required /></div></label> }
function TextField({ label, value, onChange, placeholder, hint, disabled }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; hint?: string; disabled: boolean }) { return <label className="field"><span>{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} disabled={disabled} required />{hint && <small>{hint}</small>}</label> }
function SecureNotice() { return <aside className="secure-notice"><span><Icon name="check" /></span><div><strong>Secure information</strong><p>Your financial information is encrypted and secure. We never store your full account details.</p></div></aside> }
