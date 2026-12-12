import { Banknote } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../app/context'
import { Brand } from './Brand'

export function Footer({ compact = false }: { compact?: boolean }) {
  const { user } = useApp()
  const copyright = '© ' + new Date().getFullYear() + ' KantinKu.'
  if (compact) return <footer className="workspace-footer"><span>{copyright}</span><Link to="/">Beranda KantinKu</Link></footer>
  return <footer className="site-footer">
    <div className="frame">
      <div className="footer-grid">
        <div className="footer-brand"><Brand /><p>Pesan makanan dari stan kantin kampus dan ambil pada waktu pilihanmu.</p></div>
        <nav aria-label="Jelajahi KantinKu"><h2>Jelajahi</h2><Link to="/">Beranda</Link><Link to="/menu">Menu Kantin</Link><Link to="/#cara-kerja">Cara Kerja</Link></nav>
        <nav aria-label="Akun KantinKu"><h2>Akun</h2>{user ? <Link to={'/' + user.role}>Dasbor saya</Link> : <><Link to="/login">Masuk</Link><Link to="/register">Daftar</Link></>}</nav>
      </div>
      <div className="footer-base"><small>{copyright}</small><span><Banknote size={18} aria-hidden="true" />Bayar langsung saat mengambil pesanan.</span></div>
    </div>
  </footer>
}
