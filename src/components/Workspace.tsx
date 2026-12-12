import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { ChefHat, ClipboardList, History, House, Layers, List, LogOut, Package, ShoppingBasket, Settings, Store, Users, Utensils } from 'lucide-react'
import { Brand } from './Brand'
import { Footer } from './Footer'
import { useApp } from '../app/context'
import { roleNames } from '../domain/accounts'
import type { Role } from '../domain/store'

const navigation = {
  student: [['', 'Dasbor', House], ['stalls', 'Stan Kantin', Store], ['profile', 'Profil saya', Users], ['menu', 'Menu Kantin', Utensils], ['cart', 'Keranjang', ShoppingBasket], ['orders', 'Pesanan Saya', ClipboardList], ['history', 'Riwayat Pesanan', History]],
  seller: [['', 'Dasbor', House], ['stall', 'Profil stan', Store], ['menu', 'Kelola menu', ChefHat], ['stock', 'Kelola stok', Package], ['orders', 'Pesanan masuk', ClipboardList]],
  admin: [['', 'Dasbor', House], ['students', 'Mahasiswa', Users], ['sellers', 'Penjual', Store], ['stalls', 'Semua stan', Store], ['menu', 'Semua menu', List], ['orders', 'Transaksi', Layers], ['pemeliharaan', 'Pemeliharaan', Settings]]
} as const

export function Workspace({ role }: { role: Role }) {
  const { user, store, logout } = useApp()
  const location = useLocation()
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [location.pathname, role])
  if (!user) return <Navigate replace to={role === 'admin' ? '/admin/login' : '/login?role=' + role} />
  if (user.role !== role) return <Navigate replace to={'/' + user.role} />
  if (role === 'seller' && !store.stalls.some(s => s.sellerId === user.id) && location.pathname !== '/seller/stall') return <Navigate replace to="/seller/stall" />
  return <div className="work-shell">
    <a className="skip" href="#isi">Lewati ke konten</a>
    <aside className="rail">
      <Brand />
      <p className="eyebrow">{roleNames[role]}</p>
      <nav aria-label="Menu pengguna">{navigation[role].map(([path, label, Icon]) =>
        <NavLink end={!path} key={path} to={'/' + role + (path ? '/' + path : '')}><Icon size={17} />{label}</NavLink>)}</nav>
    </aside>
    <div className="work-body"><header className="work-top"><span>Pre-order kantin kampus</span>
      <div><strong>{user.name}</strong><button className="plain" onClick={logout}><LogOut size={16} />Keluar</button></div></header>
      <main id="isi" tabIndex={-1} ref={main} className="work-content"><Outlet /></main>
      <Footer compact />
    </div>
  </div>
}
