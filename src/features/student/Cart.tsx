import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../app/context'
import { Empty, Heading } from '../../components/Blocks'
import { rupiah } from '../../lib/rupiah'
import { FoodImage } from '../../components/Food'

export function CartPage() {
  const { store, action, notify } = useApp()
  const busy = useRef(false)
  const navigate = useNavigate()
  const cart = store.cart!
  const slot = cart.pickupSlotId ?? ''
  const lines = cart.items.map(l => ({ ...l, menu: store.menu.find(m => m.id === l.menuId) }))
  const [reviewed, setReviewed] = useState(cart.quote)
  const changed = !!lines.length && reviewed !== cart.quote
  const unavailable = lines.some(line => !line.menu?.orderable || line.quantity > line.menu.stock)
  const total = lines.reduce((sum, l) => sum + (l.menu?.price ?? 0) * l.quantity, 0)

  async function placeOrder() {
    if (busy.current) return
    if (!slot) { notify('Pilih waktu pengambilan terlebih dahulu.', true); return }
    if (!window.confirm('Konfirmasi pesanan senilai ' + rupiah(total) + '? Bayar saat pengambilan.')) return
    busy.current = true
    try {
      const order = await action<string[]>('/orders','POST',{slotId: slot, quote: reviewed, revision: cart.revision}, 'Pesanan berhasil dibuat.')
      if (order) navigate('/student/orders', { state: { order } })
    } finally { busy.current = false }
  }
  return <><Heading title="Keranjang" text="Periksa porsi dan pilih jam pengambilan sebelum mengonfirmasi." />
    {!lines.length ? <Empty>Keranjang masih kosong. <Link className="text-link" to="/student/menu">Pilih menu</Link></Empty> :
    <div className="detail-grid"><section className="panel"><h2>Item pesanan</h2>{lines.map(l => <div className="cart-row" key={l.menuId}>
      {l.menu && <FoodImage item={l.menu} />}<div><h3>{l.menu?.name ?? 'Menu tidak tersedia'}</h3>
      <p>{rupiah(l.menu?.price ?? 0)} / porsi</p>{l.note && <p>Catatan · {l.note}</p>}
      {(!l.menu || !l.menu.orderable || l.quantity > l.menu.stock) && <p className="form-error">Stok berubah. Sesuaikan jumlah atau hapus item.</p>}
      <div className="qty"><button aria-label={'Kurangi ' + l.menu?.name} disabled={l.quantity <= 1 || !l.menu?.orderable || l.menu.stock < 1} onClick={() => action('/cart/items/' + l.menuId,'PATCH',{quantity: Math.min(l.quantity - 1, Math.max(l.menu?.stock ?? 1, 1))}, 'Jumlah diperbarui.')}>−</button>
      <b>{l.quantity}</b><button aria-label={'Tambah ' + l.menu?.name} disabled={!l.menu?.orderable || l.quantity >= l.menu.stock} onClick={() => action('/cart/items/' + l.menuId,'PATCH',{quantity:l.quantity + 1}, 'Jumlah diperbarui.')}>+</button></div>
      <strong>{rupiah(l.quantity * (l.menu?.price ?? 0))}</strong> <button className="plain danger" onClick={() => action('/cart/items/' + l.menuId,'DELETE',undefined, 'Item dihapus.')}>Hapus</button></div></div>)}</section>
      <div className="panel form-grid"><h2>Ringkasan pesanan</h2><label>Waktu Pengambilan<select value={slot} onChange={e => {
        const value = e.target.value
        void action('/cart/slot','PUT',{slotId:value}, 'Waktu pengambilan diperbarui.')
      }}><option value="">Pilih waktu pengambilan</option>{store.slots.filter(s => s.available).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      <p>Bayar langsung di kantin saat mengambil pesanan.</p><div className="spread"><b>Total pembayaran</b><strong>{rupiah(total)}</strong></div>
      {changed && !unavailable && <div className="confirmation">Jumlah, harga, atau stok berubah. Periksa ringkasan terbaru. <button className="text-link" onClick={() => setReviewed(cart.quote)}>Saya sudah memeriksa</button></div>}
      <button className="button primary" disabled={changed || unavailable} onClick={placeOrder}>Konfirmasi pesanan</button></div></div>}</>
}
