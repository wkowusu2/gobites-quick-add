import { useState, type FormEvent, type ReactNode } from 'react'
import './App.css'

type Tab = 'dashboard' | 'new-vendor' | 'pending-vendors' | 'menu'
type IconName = 'grid' | 'plus' | 'clock' | 'menu' | 'logout' | 'arrow' | 'store' | 'check'

const icons: Record<IconName, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  logout: <><path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" /><path d="m15 16 4-4-4-4M19 12H9" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  store: <><path d="M4 10v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9" /><path d="M3 10h18l-2-6H5l-2 6Z" /><path d="M9 21v-6h6v6" /></>,
  check: <path d="m5 12 4 4L19 6" />,
}
function Icon({ name }: { name: IconName }) { return <svg viewBox="0 0 24 24" aria-hidden="true">{icons[name]}</svg> }
const tabLabels: Record<Tab, string> = { dashboard: 'Dashboard', 'new-vendor': 'New vendor', 'pending-vendors': 'Pending vendors', menu: 'Menu' }
const navigation: { id: Tab; icon: IconName }[] = [{ id: 'dashboard', icon: 'grid' }, { id: 'new-vendor', icon: 'plus' }, { id: 'pending-vendors', icon: 'clock' }, { id: 'menu', icon: 'menu' }]

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [isSignedIn, setIsSignedIn] = useState(true)
  if (!isSignedIn) return <Login onSignIn={() => setIsSignedIn(true)} />
  return <main className="app-shell">
    <aside className="sidebar" aria-label="Primary navigation">
      <a className="brand" href="#dashboard" aria-label="GoBites home" onClick={() => setActiveTab('dashboard')}><span className="brand-mark">G</span><span className="brand-name">GoBites</span></a>
      <nav className="nav-list">{navigation.map(({ id, icon }) => <button className={`nav-item ${activeTab === id ? 'active' : ''}`} key={id} onClick={() => setActiveTab(id)} type="button"><Icon name={icon} /><span>{tabLabels[id]}</span>{id === 'pending-vendors' && <b className="nav-count">3</b>}</button>)}</nav>
      <button className="logout" type="button" onClick={() => setIsSignedIn(false)}><Icon name="logout" /><span>Log out</span></button>
    </aside>
    <section className="page-content">{activeTab === 'dashboard' ? <Dashboard onNewVendor={() => setActiveTab('new-vendor')} /> : <Placeholder tab={activeTab} />}</section>
  </main>
}
function Login({ onSignIn }: { onSignIn: () => void }) {
  const [step, setStep] = useState<'phone' | 'sending' | 'otp'>('phone')
  const [phoneNumber, setPhoneNumber] = useState('')
  const requestOtp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStep('sending')
    window.setTimeout(() => setStep('otp'), 3000)
  }
  const verifyOtp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSignIn()
  }
  return <main className="login-page">
    <section className="login-panel">
      <a className="login-brand" href="#login" aria-label="GoBites"><span className="brand-mark">G</span><span>GoBites</span></a>
      <div className="login-copy"><p className="eyebrow">Vendor management</p><h1>{step === 'otp' ? 'Check your phone' : 'Welcome back'}</h1><p className="subtitle">{step === 'otp' ? `We sent a six-digit code to ${phoneNumber}.` : 'Enter your phone number to sign in to GoBites.'}</p></div>
      {step === 'otp' ? <form className="login-form" onSubmit={verifyOtp}>
        <label>Verification code<input className="otp-input" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="000000" autoComplete="one-time-code" required /></label>
        <button className="login-submit" type="submit">Verify code <Icon name="arrow" /></button>
        <button className="back-button" type="button" onClick={() => setStep('phone')}>Use a different phone number</button>
      </form> : <form className="login-form" onSubmit={requestOtp}>
        <label>Phone number<input type="tel" inputMode="tel" placeholder="e.g. 024 123 4567" autoComplete="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} required disabled={step === 'sending'} /></label>
        <button className="login-submit" type="submit" disabled={step === 'sending'}>{step === 'sending' ? <><span className="spinner" /> Sending code…</> : <>Send verification code <Icon name="arrow" /></>}</button>
      </form>}
      <p className="login-help">Need access? <a href="mailto:hello@gobites.app">Contact your administrator</a></p>
    </section>
    <aside className="login-aside"><div className="login-decoration decoration-one" /><div className="login-decoration decoration-two" /><div className="welcome-card"><span className="welcome-icon"><Icon name="store" /></span><p className="eyebrow">Onboard with ease</p><h2>Build your vendor network, faster.</h2><p>Everything you need to add restaurants and prepare their menus for GoBites.</p><div className="welcome-points"><span><Icon name="check" /> Simple onboarding</span><span><Icon name="check" /> Menu-ready vendors</span></div></div></aside>
  </main>
}
function Dashboard({ onNewVendor }: { onNewVendor: () => void }) { return <>
  <header className="page-header"><div><p className="eyebrow">Vendor management</p><h1>Good morning, William</h1><p className="subtitle">Here’s what’s happening with your vendors today.</p></div><button className="primary-button" type="button" onClick={onNewVendor}><Icon name="plus" /> Add new vendor</button></header>
  <section className="stats" aria-label="Vendor overview">
    <article className="stat-card coral"><span className="stat-icon"><Icon name="store" /></span><div><p>All vendors</p><strong>24</strong><small>4 added this month</small></div></article>
    <article className="stat-card blue"><span className="stat-icon"><Icon name="check" /></span><div><p>Active vendors</p><strong>18</strong><small>75% of total vendors</small></div></article>
    <article className="stat-card yellow"><span className="stat-icon"><Icon name="clock" /></span><div><p>Pending setup</p><strong>3</strong><small>Need your attention</small></div></article>
  </section>
  <section className="activity-card"><div className="section-heading"><div><h2>Recent vendor activity</h2><p>Keep track of your latest onboarding work.</p></div><button className="text-button" type="button">View all <Icon name="arrow" /></button></div><div className="activity-list"><Activity initials="TL" color="orange" name="The Local Kitchen" detail="Vendor profile created" time="12 min ago" /><Activity initials="BB" color="purple" name="Buka Bistro" detail="Menu submitted for review" time="Yesterday" /><Activity initials="CF" color="green" name="Cedar Food Hub" detail="Vendor account activated" time="2 days ago" /></div></section>
</> }
function Activity({ initials, color, name, detail, time }: { initials: string; color: string; name: string; detail: string; time: string }) { return <div className="activity"><span className={`avatar ${color}`}>{initials}</span><div><strong>{name}</strong><p>{detail}</p></div><time>{time}</time></div> }
function Placeholder({ tab }: { tab: Exclude<Tab, 'dashboard'> }) { const label = tabLabels[tab]; const icon = tab === 'new-vendor' ? 'plus' : tab === 'pending-vendors' ? 'clock' : 'menu'; return <div className="placeholder"><span className="placeholder-icon"><Icon name={icon} /></span><p className="eyebrow">GoBites vendor management</p><h1>{label}</h1><p className="subtitle">This space is ready for the {label.toLowerCase()} workflow.</p></div> }
export default App
