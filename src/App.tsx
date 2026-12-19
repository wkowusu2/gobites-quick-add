import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { Login } from './features/auth/Login'
import { Dashboard } from './features/dashboard/Dashboard'
import { PlaceholderPage } from './features/shared/PlaceholderPage'
import type { Tab } from './types/navigation'
import './styles/app-shell.css'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [isSignedIn, setIsSignedIn] = useState(true)

  if (!isSignedIn) return <Login onSignIn={() => setIsSignedIn(true)} />

  return <main className="app-shell">
    <Sidebar activeTab={activeTab} onLogout={() => setIsSignedIn(false)} onTabChange={setActiveTab} />
    <section className="page-content">{activeTab === 'dashboard' ? <Dashboard onNewVendor={() => setActiveTab('new-vendor')} /> : <PlaceholderPage tab={activeTab} />}</section>
  </main>
}

export default App
