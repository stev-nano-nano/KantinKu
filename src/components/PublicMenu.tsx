import { Link } from 'react-router-dom'
import { useApp } from '../app/context'
import { byIds } from '../data/api'
import { StallCards } from '../features/stalls/Stalls'
import { MenuCards } from './MenuCards'
export function PublicMenu() {
  const { store } = useApp()
  const rec = store.recommendations
  return <><section className="frame how public-menu"><div className="spread"><h2>Pilihan menu kantin</h2><Link className="text-link" to="/menu">Semua menu →</Link></div>
    <MenuCards items={byIds(store.menu, rec.menuPicks)} /></section><section className="frame how public-menu"><div className="spread"><h2>Rekomendasi stan</h2><Link className="text-link" to="/stan">Semua stan →</Link></div>
    <StallCards rows={byIds(store.stalls, rec.stallPicks)} /></section></>
}
