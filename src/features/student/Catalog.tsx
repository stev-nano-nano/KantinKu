import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../app/context'
import { Empty, Heading, SearchBox } from '../../components/Blocks'
import { FoodImage } from '../../components/Food'
import { statusNames } from '../../domain/commerce'
import { rupiah } from '../../lib/rupiah'
import { byIds } from '../../data/api'
import { MenuCards as Cards } from '../../components/MenuCards'
import { StallCards } from '../stalls/Stalls'
export function StudentDashboard() {
  const { store, user } = useApp()
  const active = store.orders.filter(o => o.studentId === user!.id && o.status !== 'completed')
  const rec = store.recommendations
  return <><Heading title={'Selamat datang, ' + user!.name + '!'} text="Siapkan makan siangmu sebelum jam istirahat." />
    <section className="panel"><div className="spread"><h2>Pesanan aktif ({active.length})</h2><Link className="text-link" to="/student/orders">Lihat pesanan</Link></div>
    {active.length ? active.slice(0, 3).map(o => <p key={o.id}>{o.items.map(i => i.name).join(', ')} · {statusNames[o.status]} · {o.pickupLabel}</p>) : <p>Belum ada pesanan yang sedang disiapkan.</p>}</section>
    <div className="spread"><h2>Rekomendasi stan</h2><Link className="text-link" to="/student/stalls">Semua stan</Link></div>
    <StallCards rows={byIds(store.stalls, rec.stallPicks)} /><div className="spread"><h2>Menu terbaru</h2><Link className="text-link" to="/student/menu">Semua menu</Link></div>
    <Cards items={byIds(store.menu, rec.menuNew)} /><h2>Menu populer</h2>{rec.menuPopular.length ? <Cards items={byIds(store.menu, rec.menuPopular)} /> : <Empty>Belum ada pembelian selesai untuk menentukan menu populer.</Empty>}</>
}
export function Catalog({ publicPage = false }: { publicPage?: boolean }) {
  const { store } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [availability, setAvailability] = useState('')
  const [stall, setStall] = useState(''), [sort, setSort] = useState('')
  const menu = store.menu.filter(m => m.active && store.stalls.some(s => s.active && s.ownerActive && s.id === m.stallId))
  const filtered = menu.filter(m => m.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!stall || m.stallId === stall) && (!category || category === m.category) && (!availability || (availability === 'ada' ? m.stock > 0 && m.orderable : !m.stock))).sort((a,b) => sort === 'low' ? a.price-b.price : sort === 'high' ? b.price-a.price : sort === 'popular' ? b.sold-a.sold : 0)
  return <><Heading title="Menu Kantin" text="Pilih hidangan dari stan kantin kampus." /><div className="filters">
    <SearchBox label="Cari makanan atau minuman" value={query} set={setQuery} />
    <select aria-label="Kategori" value={category} onChange={e => setCategory(e.target.value)}><option value="">Semua kategori</option>{[...new Set(menu.map(m => m.category))].map(c => <option key={c}>{c}</option>)}</select>
    <select aria-label="Filter stan" value={stall} onChange={e => setStall(e.target.value)}><option value="">Semua stan</option>{store.stalls.filter(s => s.active && s.ownerActive).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
    <select aria-label="Urutkan" value={sort} onChange={e => setSort(e.target.value)}><option value="">Terbaru</option><option value="low">Harga terendah</option><option value="high">Harga tertinggi</option><option value="popular">Terpopuler</option></select>
    <select aria-label="Ketersediaan" value={availability} onChange={e => setAvailability(e.target.value)}><option value="">Semua stok</option><option value="ada">Tersedia</option><option value="habis">Habis</option></select>
  </div><Cards items={filtered} />
    {publicPage && <p className="slot-note">Waktu Pengambilan · {store.slots.filter(s => s.available).map(s => s.label).join(' / ') || 'Belum tersedia'}</p>}</>
}
export function Detail() {
  const { id } = useParams()
  const { store, action } = useApp()
  const [quantity,setQuantity] = useState(1)
  const item = store.menu.find(m => m.id === id && m.active && store.stalls.some(s => s.id === m.stallId && s.active && s.ownerActive))
  if (!item) return <Empty>Menu ini tidak tersedia. <Link className="text-link" to="/student/menu">Kembali ke menu</Link></Empty>
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    await action('/cart/items','POST',{menuId: id, quantity, note: String(data.get('note') ?? '')}, 'Menu ditambahkan ke keranjang.')
  }
  return <><Link className="text-link" to="/student/menu">← Menu Kantin</Link><Heading title={item.name} text={item.stallName} />
    <div className="detail-grid"><div className="panel"><FoodImage item={item} /><h2>{item.category}</h2><p>{item.description}</p></div>
    <form className="panel form-grid" onSubmit={submit}><h2>{rupiah(item.price)}</h2><p>{!item.stock ? 'Stok habis' : item.orderable ? 'Tersisa ' + item.stock + ' porsi' : 'Stan sedang tutup'}</p>
    <label>Jumlah porsi<input name="quantity" type="number" min="1" max={item.stock} value={quantity || ''} onChange={e => setQuantity(Number(e.target.value))} required /></label>
    <label>Catatan untuk penjual<textarea name="note" rows={2} maxLength={300} /></label>
    <div className="spread"><strong>Subtotal</strong>{rupiah(quantity * item.price)}</div>
    <button disabled={!item.stock || !item.orderable} className="button primary">Tambah ke keranjang</button>
    <Link className="text-link" to="/student/cart">Buka keranjang</Link></form></div></>
}
