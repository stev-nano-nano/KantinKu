import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../app/context'
import { Empty, Heading, SearchBox, dateTime } from '../../components/Blocks'
import { stages, statusNames } from '../../domain/commerce'
import { rupiah } from '../../lib/rupiah'
import type { Ticket as Order } from '../../data/api'

function localDate(value: string) {
  const date = new Date(value)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
function Ticket({ order }: { order: Order }) {
  const { user, action } = useApp()
  const next = stages[stages.indexOf(order.status) + 1]
  const seller = order.stallName
  const student = order.studentName
  return <article className="panel ticket">
    <div className="spread"><h2>Pesanan #{order.id.slice(0, 8)}</h2><span className={'pill ' + order.status}>{statusNames[order.status]}</span></div>
    <p>{student} · {seller}</p><p>Dipesan {dateTime(order.createdAt)} · Ambil {order.pickupLabel}</p>
    <ol className="timeline" aria-label="Perkembangan pesanan">{stages.map((s, i) => {
      const event = order.history?.find(entry => entry.status === s)
      return <li key={s} className={i <= stages.indexOf(order.status) ? 'reached' : ''} aria-current={s === order.status ? 'step' : undefined}>
        <span>{statusNames[s]}</span>{event && <small>{dateTime(event.at)} · {event.actorName}</small>}
      </li>
    })}</ol>
    <details><summary>Detail pesanan</summary><p className="order-id">ID · {order.id}</p>
    <ul>{order.items.map((item, i) => <li key={i}><strong>{item.quantity} × {item.name}</strong> · {rupiah(item.unitPrice)} / porsi · {rupiah(item.unitPrice * item.quantity)}{item.note && <p>Catatan · {item.note}</p>}</li>)}</ul>
    <p>Bayar langsung saat pengambilan.</p></details>
    <div className="spread"><strong>Total {rupiah(order.total)}</strong>{user?.role === 'seller' && next && <button className="button primary" onClick={() => {
      if (next === 'completed' && !window.confirm('Pesanan sudah diserahkan kepada mahasiswa?')) return
      void action('/orders/' + order.id + '/status','PATCH',{status:next}, 'Status pesanan diperbarui.')
    }}>{next === 'processing' ? 'Proses pesanan' : next === 'ready' ? 'Tandai siap diambil' : 'Selesaikan pesanan'}</button>}</div>
  </article>
}
export function Orders({ history = false }: { history?: boolean }) {
  const { user, store } = useApp()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [student, setStudent] = useState('')
  const [seller, setSeller] = useState('')
  const [date, setDate] = useState('')
  const { state } = useLocation()
  const admin = user!.role === 'admin'
  const studentRole = user!.role === 'student'
  const orders = store.orders.filter(o => {
    if (studentRole && (o.studentId !== user!.id || (o.status === 'completed') !== history)) return false
    if (user!.role === 'seller' && o.sellerId !== user!.id) return false
    const names = [o.studentName, o.stallName]
    const searchable = [o.id, ...names, ...o.items.map(i => i.name)].join(' ').toLowerCase()
    return searchable.includes(query.trim().toLowerCase()) && (!status || o.status === status) &&
      (!student || student === o.studentId) && (!seller || seller === o.sellerId) && (!date || localDate(o.createdAt) === date)
  })
  return <><Heading title={admin ? 'Pemantauan transaksi' : studentRole ? history ? 'Riwayat Pesanan' : 'Pesanan Saya' : 'Pesanan masuk'} />
    {studentRole && !history && Array.isArray(state?.order) && orders.some(o => state.order.includes(o.id)) && <p className="confirmation">{state.order.length} pesanan berhasil dibuat. Bayar saat pengambilan.</p>}
    <div className="filters"><SearchBox label="Cari ID, menu, atau nama" value={query} set={setQuery} />
    {!history && <select aria-label="Status pesanan" value={status} onChange={e => setStatus(e.target.value)}><option value="">Semua status</option>{stages.filter(s => !studentRole || s !== 'completed').map(s => <option key={s} value={s}>{statusNames[s]}</option>)}</select>}
    {(admin || history) && <label>Tanggal transaksi<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>}
    {admin && <>{(['student', 'seller'] as const).map(role => <select aria-label={role === 'student' ? 'Filter mahasiswa' : 'Filter penjual'} key={role} value={role === 'student' ? student : seller} onChange={e => (role === 'student' ? setStudent : setSeller)(e.target.value)}>
      <option value="">{role === 'student' ? 'Semua mahasiswa' : 'Semua penjual'}</option>{store.users.filter(u => u.role === role).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select>)}</>}
    </div>{orders.length ? orders.map(o => <Ticket key={o.id} order={o} />) : <Empty>Belum ada pesanan yang sesuai.</Empty>}</>
}
