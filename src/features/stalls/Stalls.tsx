import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../app/context'
import { Empty, Heading, SearchBox } from '../../components/Blocks'
import { FoodImage } from '../../components/Food'
import { MenuCards } from '../../components/MenuCards'
import { readPhoto } from '../../lib/read-photo'
import { byIds, type Stall } from '../../data/api'

export function StallCards({ rows, monitoring = false }: { rows: Stall[]; monitoring?: boolean }) {
  const { user } = useApp()
  if (!rows.length) return <Empty>Belum ada stan yang sesuai.</Empty>
  return <div className="food-grid">{rows.map(s => <article key={s.id} className="food-card"><FoodImage item={s} />
    <div><small>{s.location} · {s.hours}</small><h3>{s.name}</h3><p>{s.description}</p>
    <p><span className="pill">{!s.active || !s.ownerActive ? 'Nonaktif' : s.open ? 'Buka' : 'Tutup'}</span> · {s.availableCount} menu tersedia</p>
    <small>{s.completed ? s.completed + ' pesanan selesai' : 'Stan Baru'}</small>
    <Link className="text-link" to={monitoring ? '/admin/menu?stall=' + s.id : (user?.role === 'student' ? '/student/stalls/' : '/stan/') + s.id}>{monitoring ? 'Pantau menu' : 'Lihat stan'}</Link></div></article>)}</div>
}
export function StallDirectory({ monitoring = false }: { monitoring?: boolean }) {
  const { store } = useApp()
  const [query, setQuery] = useState(''), [status, setStatus] = useState('')
  const [section, setSection] = useState('')
  const lists = store.recommendations
  const source = section === 'new' ? byIds(store.stalls,lists.stallNew) : section === 'popular' ? byIds(store.stalls,lists.stallPopular) : section === 'picks' ? byIds(store.stalls,lists.stallPicks) : store.stalls
  const rows = source.filter(s => (monitoring || (s.active && s.ownerActive)) && (s.name + ' ' + s.location).toLowerCase().includes(query.trim().toLowerCase()) &&
    (!status || (s.active && s.ownerActive ? s.open ? 'open' : 'closed' : 'inactive') === status))
  return <div className="directory"><Heading title={monitoring ? 'Pemantauan stan' : 'Stan Kantin'} text="Temukan lokasi stan, jam buka, dan hidangan yang tersedia." />
    {!monitoring && <nav className="stall-tabs" aria-label="Pilihan stan">{[['','Semua stan'],['picks','Stan rekomendasi'],['popular','Stan populer'],['new','Stan baru']].map(([value,label]) =>
      <button key={value} className={'button ' + (section === value ? 'primary' : 'secondary')} aria-pressed={section === value} onClick={() => setSection(value!)}>{label}</button>)}</nav>}
    <div className="filters"><SearchBox label="Cari stan atau lokasi" value={query} set={setQuery} />
    <select aria-label="Status stan" value={status} onChange={e => setStatus(e.target.value)}><option value="">Semua status</option><option value="open">Buka</option><option value="closed">Tutup</option>{monitoring && <option value="inactive">Nonaktif</option>}</select></div>
    <StallCards rows={rows} monitoring={monitoring} /></div>
}
export function StallDetail() {
  const { id } = useParams(), { store } = useApp()
  const stall = store.stalls.find(s => s.id === id && s.active && s.ownerActive)
  if (!stall) return <Empty>Stan tidak tersedia.</Empty>
  return <div className="directory"><Heading title={stall.name} text={stall.description} /><section className="panel">
    <p>{stall.location} · {stall.hours} · {stall.open ? 'Buka' : 'Tutup'}</p><p>{stall.availableCount} menu tersedia</p></section>
    <h2>Menu stan</h2><MenuCards items={store.menu.filter(m => m.stallId === id && m.active)} /></div>
}
export function StallEditor() {
  const { store, user, action, notify } = useApp()
  const stall = store.stalls.find(s => s.sellerId === user!.id)
  const [photo, setPhoto] = useState(stall?.imagePath ?? 'geprek')
  const [reading, setReading] = useState(false)
  async function upload(file?: File) {
    if (!file) return
    setReading(true)
    try { setPhoto(await readPhoto(file)) }
    catch (err) { notify(err instanceof Error ? err.message : 'Foto belum dapat diunggah.', true) }
    finally { setReading(false) }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const fields = Object.fromEntries(['name','description','location','hours'].map(k => [k, String(data.get(k))]))
    await action('/seller/stall','PUT',{ ...fields, imagePath: photo, active: data.has('active'), open: data.has('open') },'Profil stan tersimpan.')
  }
  return <><Heading title="Profil stan" text={stall ? user!.name : 'Lengkapi identitas stan sebelum menambahkan menu pertama Anda.'} />
    <form className="panel form-grid" onSubmit={submit}><label>Nama stan<input name="name" defaultValue={stall?.name} required maxLength={100} /></label>
    <label>Deskripsi stan<textarea name="description" defaultValue={stall?.description} required maxLength={500} /></label>
    <label>Lokasi<input name="location" defaultValue={stall?.location} required maxLength={100} /></label>
    <label>Jam operasional<input name="hours" defaultValue={stall?.hours} required maxLength={100} /></label>
    <label>Foto stan<select disabled={reading} value={photo} onChange={e => setPhoto(e.target.value)}><option value="geprek">Nasi ayam geprek</option><option value="mie">Mi ayam</option><option value="teh">Es teh</option>{photo.startsWith('data:') && <option value={photo}>Foto unggahan</option>}</select></label>
    <label>Unggah foto stan<input type="file" disabled={reading} accept="image/jpeg,image/png,image/webp" onChange={e => void upload(e.target.files?.[0])} /></label>
    <label className="check"><input name="active" type="checkbox" defaultChecked={stall?.active ?? true} />Stan aktif di katalog</label>
    <label className="check"><input name="open" type="checkbox" defaultChecked={stall?.open ?? true} />Buka untuk pemesanan</label>
    <button className="button primary" disabled={reading}>Simpan profil stan</button>{stall && <Link className="text-link" to="/seller/menu">Kelola menu stan</Link>}</form></>
}
