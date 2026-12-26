import { useState, useSyncExternalStore } from 'react'
import { Sidebar } from './components/Sidebar'
import { Login } from './features/auth/Login'
import { Dashboard } from './features/dashboard/Dashboard'
import { NewVendor } from './features/vendors/NewVendor'
import { PendingVendors } from './features/vendors/PendingVendors'
import { PlaceholderPage } from './features/shared/PlaceholderPage'
import { clearSession, getAccessToken, startSession, subscribeToSession } from './features/auth/session'
import type { Tab } from './types/navigation'
import './styles/app-shell.css'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const accessToken = useSyncExternalStore(subscribeToSession, getAccessToken, getAccessToken)

  if (!accessToken) return <Login onSignIn={startSession} />

  return <main className="app-shell">
    <Sidebar activeTab={activeTab} onLogout={clearSession} onTabChange={setActiveTab} />
    <section className="page-content">{activeTab === 'dashboard' ? <Dashboard onNewVendor={() => setActiveTab('new-vendor')} /> : activeTab === 'new-vendor' ? <NewVendor /> : activeTab === 'pending-vendors' ? <PendingVendors /> : <PlaceholderPage tab={activeTab} />}</section>
  </main>
}

export default App
