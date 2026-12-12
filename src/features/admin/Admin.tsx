import { useState } from 'react'
import { useApp } from '../../app/context'
import { Empty, Heading, SearchBox, Stats, dateTime } from '../../components/Blocks'
import { Dialog } from '../../components/Dialog'
import { roleNames } from '../../domain/accounts'
import { stages, statusNames } from '../../domain/commerce'

export function AdminDashboard() {
  const { store } = useApp()
  const orderEvents = store.orders.map(o => ({ at: o.createdAt, message: '#' + o.id.slice(0, 8) + ' · ' + statusNames.waiting }))
  const activity = [...store.activity, ...orderEvents].sort((a, b) => b.at.localeCompare(a.at))
  return <><Heading title="Dasbor Administrator" text="Pantau akun, menu, dan transaksi KantinKu." />
    <Stats values={[['Mahasiswa', store.users.filter(u => u.role === 'student').length], ['Penjual', store.users.filter(u => u.role === 'seller').length], ['Stan', store.stalls.length], ['Menu', store.menu.length], ['Pesanan', store.orders.length]]} />
    <h2>Distribusi status pesanan</h2><Stats values={stages.map(s => [statusNames[s], store.orders.filter(o => o.status === s).length])} />
    <section className="panel"><h2>Aktivitas terbaru</h2>{activity.length ? activity.slice(0, 8).map((event, i) => <p key={i}>{event.message} · {dateTime(event.at)}</p>) : <p>Belum ada aktivitas akun, menu, atau transaksi.</p>}</section>
    </>
}

export function Accounts({ role }: { role: 'student' | 'seller' }) {
  const { store, action } = useApp()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const users = store.users.filter(u => u.role === role && (u.name + ' ' + u.email).toLowerCase().includes(query.trim().toLowerCase()))
  const account = store.users.find(u => u.id === selected && u.role === role)
  const orders = account ? store.orders.filter(o => (role === 'seller' ? o.sellerId : o.studentId) === account.id) : []
  return <><Heading title={'Manajemen ' + roleNames[role].toLowerCase()} /><SearchBox label="Cari nama atau email" value={query} set={setQuery} />
    {users.length ? <section className="panel">{users.map(u => <div className="account-row" key={u.id}><div><h3>{u.name}</h3><p>{u.email}</p></div><span className="pill">{u.active ? 'Aktif' : 'Nonaktif'}</span>
    <div className="row-actions"><button className="button secondary" onClick={() => setSelected(u.id)}>Detail akun</button>
    <button className="plain" onClick={() => { if (window.confirm((u.active ? 'Nonaktifkan ' : 'Aktifkan ') + u.name + '?')) void action('/admin/users/' + u.id,'PATCH',{active:!u.active}, 'Status akun diperbarui.') }}>{u.active ? 'Nonaktifkan' : 'Aktifkan'}</button></div></div>)}</section> : <Empty>Akun tidak ditemukan.</Empty>}
    {account && <Dialog title={account.name} close={() => setSelected(null)}><p>{account.email}</p><p>{roleNames[role]} · {account.active ? 'Aktif' : 'Nonaktif'}</p>
    {role === 'seller' && <><h3>Profil stan</h3>{store.stalls.filter(s => s.sellerId === account.id).map(s => <p key={s.id}>{s.name} · {s.location} · {s.hours}</p>)}<h3>Menu stan</h3>{store.menu.filter(m => m.sellerId === account.id).map(m => <p key={m.id}>{m.name} · {m.stock} porsi</p>)}{!store.menu.some(m => m.sellerId === account.id) && <p>Belum ada menu.</p>}</>}
    <h3>Aktivitas akun</h3>{store.activity.filter(e => e.actorId === account.id).slice(0,5).map((e,i) => <p key={i}>{e.message} · {dateTime(e.at)}</p>)}
    <h3>Aktivitas pesanan ({orders.length})</h3>{orders.slice(0, 5).map(o => <p key={o.id}>#{o.id.slice(0, 8)} · {statusNames[o.status]} · {dateTime(o.updatedAt)}</p>)}</Dialog>}</>
}
