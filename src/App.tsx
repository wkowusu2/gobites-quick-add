import { useState, useSyncExternalStore } from 'react'
import { Sidebar } from './components/Sidebar'
import { Login } from './features/auth/Login'
// import { Dashboard } from './features/dashboard/Dashboard'
import { NewVendor } from './features/vendors/NewVendor'
// import { PendingVendors } from './features/vendors/PendingVendors'
import { Menu } from './features/menu/Menu'
import { Details } from './features/details/Details'
// import { PlaceholderPage } from './features/shared/PlaceholderPage'
import { getErrorMessage, logout } from './features/auth/api'
import { clearSession, getAccessToken, startSession, subscribeToSession } from './features/auth/session'
import type { Tab } from './types/navigation'
import './styles/app-shell.css'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('new-vendor')
  const accessToken = useSyncExternalStore(subscribeToSession, getAccessToken, getAccessToken)
  async function handleLogout() {
    try {
      const response = await logout()
      if (!response.success) {
        window.alert(getErrorMessage(response.error, 'We could not log you out. Please try again.'))
        return
      }
      clearSession()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'We could not log you out. Please try again.'
      window.alert(message)
    }
  }

  if (!accessToken) return <Login onSignIn={startSession} />

  return <main className="app-shell">
    <Sidebar activeTab={activeTab} onLogout={handleLogout} onTabChange={setActiveTab} />
    <section className="page-content">{/* Dashboard and Pending Vendors are temporarily disabled. */}{activeTab === 'menu' ? <Menu /> : activeTab === 'details' ? <Details /> : <NewVendor />}</section>
  </main>
}

export default App
