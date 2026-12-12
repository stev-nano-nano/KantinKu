import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, LogIn } from 'lucide-react'
import { useApp } from './context'
import { Brand } from '../components/Brand'
import { Footer } from '../components/Footer'

export function AppLayout() {
  const { user } = useApp()
  const { pathname, hash, key } = useLocation()
  const previous = useRef(pathname)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (pathname === '/' && hash === '#cara-kerja') {
      const heading = document.getElementById('cara-kerja')
      heading?.focus({ preventScroll: true })
      heading?.scrollIntoView({ block: 'start' })
    } else if (previous.current !== pathname || !hash) {
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    previous.current = pathname
  }, [pathname, hash, key])

  return <div className="flex min-h-screen flex-col">
    <a className="skip" href="#konten">Lewati ke konten</a>
    <header className="topbar"><div className="frame header-inner">
      <Brand />
      <nav className="primary-nav" aria-label="Navigasi utama">
        <NavLink end to="/">Beranda</NavLink><NavLink to="/menu">Menu Kantin</NavLink><NavLink to="/stan">Stan Kantin</NavLink>
      </nav>
      <Link className="button primary" to={user ? '/' + user.role : '/login'}>
        {user ? <LayoutDashboard size={16} aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}{user ? 'Dasbor saya' : 'Masuk'}
      </Link>
    </div></header>
    <main id="konten" ref={main} tabIndex={-1} className="flex-1"><Outlet /></main>
    <Footer />
  </div>
}
