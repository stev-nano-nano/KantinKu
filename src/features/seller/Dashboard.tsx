import { Link } from 'react-router-dom'
import { useApp } from '../../app/context'
import { Heading, Stats } from '../../components/Blocks'
import { stages, statusNames } from '../../domain/commerce'
import { rupiah } from '../../lib/rupiah'

export function SellerDashboard() {
  const { user, store } = useApp()
  const orders = store.orders.filter(o => o.sellerId === user!.id)
  const menu = store.menu.filter(m => m.sellerId === user!.id && m.active)
  const low = menu.filter(m => m.stock <= 5)
  const income = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.total, 0)
  return <><Heading title="Dasbor Penjual" text={user!.name} />
    <Stats values={[...stages.map(s => [statusNames[s], orders.filter(o => o.status === s).length] as [string, number]), ['Total menu', store.menu.filter(m => m.sellerId === user!.id).length], ['Menu aktif', menu.length], ['Stok menipis', low.filter(m => m.stock > 0).length], ['Stok habis', low.filter(m => !m.stock).length], ['Pendapatan pesanan selesai', rupiah(income)]]} />
    <section className="panel"><div className="spread"><h2>Pesanan terbaru</h2><Link className="text-link" to="/seller/orders">Lihat pesanan masuk</Link></div>
    {orders.length ? orders.slice(0, 5).map(o => <div className="line spread" key={o.id}><span>#{o.id.slice(0, 8)} · {o.items.map(i => i.name).join(', ')}</span><span className="pill">{statusNames[o.status]}</span></div>) : <p>Belum ada pesanan masuk.</p>}</section>
    <section className="panel"><div className="spread"><h2>Stok perlu perhatian</h2><Link className="text-link" to="/seller/stock">Kelola stok</Link></div>
    {low.length ? low.map(m => <p key={m.id}>{m.name} · {m.stock} porsi</p>) : <p>Belum ada menu aktif dengan stok lima porsi atau kurang.</p>}</section></>
}
