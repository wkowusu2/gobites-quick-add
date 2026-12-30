import { Icon, type IconName } from '../../components/Icon'
import { tabLabels, type Tab } from '../../types/navigation'
const iconByTab: Record<Exclude<Tab, 'dashboard'>, IconName> = { 'new-vendor': 'plus', 'pending-vendors': 'clock', menu: 'menu', details: 'store' }
export function PlaceholderPage({ tab }: { tab: Exclude<Tab, 'dashboard'> }) { const label = tabLabels[tab]; return <div className="placeholder"><span className="placeholder-icon"><Icon name={iconByTab[tab]} /></span><p className="eyebrow">GoBites vendor management</p><h1>{label}</h1><p className="subtitle">This space is ready for the {label.toLowerCase()} workflow.</p></div> }
