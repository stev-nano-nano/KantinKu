import { ArrowRight, ChefHat, Clock3, ListChecks, Store, Utensils } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FoodImage } from '../components/Food'
import { useApp } from '../app/context'
import { PublicMenu } from '../components/PublicMenu'

const steps = [
  { icon: ListChecks, title: 'Pilih menu kantin', text: 'Lihat pilihan makanan, harga per porsi, dan sisa stok dari stan kantin.' },
  { icon: Clock3, title: 'Tentukan jam ambil', text: 'Pilih waktu pengambilan yang sesuai dengan jeda kuliahmu.' },
  { icon: Store, title: 'Ambil di stan', text: 'Saat pesanan siap, datang ke stan dan bayar langsung di kantin.' }
]

export function Home() {
  const { user, store } = useApp()
  const featured = store.menu.find(item => item.id === store.recommendations.menuPicks[0])
  const start = user ? (user.role === 'student' ? '/student/menu' : '/' + user.role) : '/login?order=1'
  return (
    <>
      <section className="hero">
        <div className="frame hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><Utensils size={16} aria-hidden="true" /> Pre-order kantin kampus</p>
            <h1>Pesan makanan <span>kantin lebih mudah.</span></h1>
            <p className="intro">Pilih hidangan sebelum jam istirahat, tentukan waktu pengambilan, lalu bayar langsung di stan kantin.</p>
            <div className="actions">
              <Link className="button primary" to={start}>{user && user.role !== 'student' ? 'Buka dasbor saya' : 'Mulai pesan'} <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link className="button secondary" to="/menu"><Utensils size={17} aria-hidden="true" /> Lihat menu kantin</Link>
            </div>
          </div>
          <figure className="featured">
            <FoodImage featured item={featured ?? { name: 'Hidangan kantin kampus' }} />
            {featured && <figcaption><ChefHat size={20} aria-hidden="true" /><span>{featured.name}</span></figcaption>}
          </figure>
        </div>
      </section>
      <PublicMenu />
      <section className="frame how" aria-labelledby="cara-kerja">
        <h2 id="cara-kerja" tabIndex={-1}>Cara kerja KantinKu</h2>
        <p className="section-subtitle">Dari memilih menu sampai mengambil pesanan di stan.</p>
        <ol className="steps">
          {steps.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span className="step-icon"><Icon size={22} aria-hidden="true" /></span>
              <h3>{title}</h3><p>{text}</p>
            </li>
          ))}
        </ol>
        {!user && <div className="signup-strip"><h2>Mulai pre-order di KantinKu</h2><Link className="button secondary" to="/register">Daftar akun</Link></div>}
      </section>
    </>
  )
}
