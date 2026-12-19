import { useState, type FormEvent } from 'react'
import { Brand } from '../../components/Brand'
import { Icon } from '../../components/Icon'
import './login.css'

type LoginStep = 'phone' | 'sending' | 'otp'
export function Login({ onSignIn }: { onSignIn: () => void }) {
  const [step, setStep] = useState<LoginStep>('phone')
  const [phoneNumber, setPhoneNumber] = useState('')
  function requestOtp(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setStep('sending'); window.setTimeout(() => setStep('otp'), 3000) }
  function verifyOtp(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSignIn() }
  const isOtpStep = step === 'otp'
  return <main className="login-page"><section className="login-panel"><Brand compact /><div className="login-copy"><p className="eyebrow">Vendor management</p><h1>{isOtpStep ? 'Check your phone' : 'Welcome back'}</h1><p className="subtitle">{isOtpStep ? `We sent a six-digit code to ${phoneNumber}.` : 'Enter your phone number to sign in to GoBites.'}</p></div>{isOtpStep ? <form className="login-form" onSubmit={verifyOtp}><label>Verification code<input className="otp-input" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="000000" autoComplete="one-time-code" required /></label><button className="login-submit" type="submit">Verify code <Icon name="arrow" /></button><button className="back-button" type="button" onClick={() => setStep('phone')}>Use a different phone number</button></form> : <form className="login-form" onSubmit={requestOtp}><label>Phone number<input type="tel" inputMode="tel" placeholder="e.g. 024 123 4567" autoComplete="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} required disabled={step === 'sending'} /></label><button className="login-submit" type="submit" disabled={step === 'sending'}>{step === 'sending' ? <><span className="spinner" /> Sending code…</> : <>Send verification code <Icon name="arrow" /></>}</button></form>}<p className="login-help">Need access? <a href="mailto:hello@gobites.app">Contact your administrator</a></p></section><aside className="login-aside"><div className="login-decoration decoration-one" /><div className="login-decoration decoration-two" /><div className="welcome-card"><span className="welcome-icon"><Icon name="store" /></span><p className="eyebrow">Onboard with ease</p><h2>Build your vendor network, faster.</h2><p>Everything you need to add restaurants and prepare their menus for GoBites.</p><div className="welcome-points"><span><Icon name="check" /> Simple onboarding</span><span><Icon name="check" /> Menu-ready vendors</span></div></div></aside></main>
}
