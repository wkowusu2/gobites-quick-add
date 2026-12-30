import { Brand } from './Brand'
import { Icon, type IconName } from './Icon'
import { ApiResponseCard } from '../features/auth/ApiResponseCard'
import { tabLabels, type Tab } from '../types/navigation'
import '../styles/debug-sidebar.css'
const navigation: { id: Tab; icon: IconName }[] = [
  // { id: 'dashboard', icon: 'grid' },
  { id: 'new-vendor', icon: 'plus' },
  // { id: 'pending-vendors', icon: 'clock' },
  { id: 'menu', icon: 'menu' },
  { id: 'details', icon: 'store' },
]
type SidebarProps = { activeTab: Tab; onTabChange: (tab: Tab) => void; onLogout: () => void }
export function Sidebar({ activeTab, onTabChange, onLogout }: SidebarProps) { return <aside className="sidebar" aria-label="Primary navigation"><Brand /><nav className="nav-list">{navigation.map(({ id, icon }) => <button className={`nav-item ${activeTab === id ? 'active' : ''}`} key={id} onClick={() => onTabChange(id)} type="button"><Icon name={icon} /><span>{tabLabels[id]}</span>{id === 'pending-vendors' && <b className="nav-count">3</b>}</button>)}</nav><div className="sidebar-footer"><ApiResponseCard /><button className="logout" type="button" onClick={onLogout}><Icon name="logout" /><span>Log out</span></button></div></aside> }
