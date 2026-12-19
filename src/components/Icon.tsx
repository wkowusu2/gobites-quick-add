import type { ReactNode } from 'react'
export type IconName = 'grid' | 'plus' | 'clock' | 'menu' | 'logout' | 'arrow' | 'store' | 'check'
const icons: Record<IconName, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>, plus: <><path d="M12 5v14M5 12h14" /></>, clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>, menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>, logout: <><path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" /><path d="m15 16 4-4-4-4M19 12H9" /></>, arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>, store: <><path d="M4 10v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9" /><path d="M3 10h18l-2-6H5l-2 6Z" /><path d="M9 21v-6h6v6" /></>, check: <path d="m5 12 4 4L19 6" />,
}
export function Icon({ name }: { name: IconName }) { return <svg viewBox="0 0 24 24" aria-hidden="true">{icons[name]}</svg> }
