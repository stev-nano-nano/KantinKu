import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '../../app/context'
import { Empty, Heading, SearchBox } from '../../components/Blocks'
import { Dialog } from '../../components/Dialog'
import { FoodImage } from '../../components/Food'
import { stockLabel } from '../../domain/commerce'
import type { Food as MenuItem } from '../../data/api'
import { readPhoto } from '../../lib/read-photo'
import { rupiah } from '../../lib/rupiah'

function Editor({ item, close }: { item: MenuItem | null; close: () => void }) {
  const { action, notify, store } = useApp()
  const [photo, setPhoto] = useState(item?.imagePath ?? 'geprek')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function imageError(message: string) { setError(message); notify(message, true) }
  async function upload(file?: File) {
    if (!file) return
    setBusy(true)
    try {
      setPhoto(await readPhoto(file))
      setError('')
    } catch (err) {
      imageError(err instanceof Error ? err.message : 'Foto belum dapat diunggah.')
    } finally { setBusy(false) }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const data = new FormData(e.currentTarget)
    setBusy(true)
    const saved = await action<string>(item ? '/seller/menu/' + item.id : '/seller/menu',item ? 'PUT' : 'POST',{
        ...(item ? {version:item.version} : {}),
        name: String(data.get('name')), description: String(data.get('description')), category: String(data.get('category')),
        price: Number(data.get('price')), stock: Number(data.get('stock')), imagePath: photo, active: data.get('active') === 'on'
    }, 'Menu tersimpan.', setError)
    setBusy(false)
    if (saved) close()
  }
  return <Dialog title={item ? 'Ubah menu' : 'Tambah menu'} close={close}><form className="form-grid" onSubmit={submit}>
    <label>Nama menu<input name="name" defaultValue={item?.name} required maxLength={100} /></label>
    <label>Deskripsi<textarea name="description" defaultValue={item?.description} required maxLength={500} /></label>
    <label>Kategori<select name="category" defaultValue={item?.category ?? 'Makanan'}>{store.categories.map(c => <option key={c}>{c}</option>)}</select></label>
    <div className="twocol"><label>Harga (Rp)<input name="price" type="number" min="0" required defaultValue={item?.price} /></label>
    <label>Stok awal / saat ini<input name="stock" type="number" min="0" required defaultValue={item?.stock ?? 0} /></label></div>
    <label>Gambar menu<select disabled={busy} value={photo.startsWith('data:') ? 'unggahan' : photo} onChange={e => setPhoto(e.target.value)}>
      <option value="geprek">Nasi ayam geprek</option><option value="mie">Mie ayam jamur</option><option value="teh">Es teh manis</option>{photo.startsWith('data:') && <option value="unggahan">Gambar unggahan</option>}
    </select></label><label>Atau unggah foto (maks. 350 KB)<input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e => void upload(e.target.files?.[0])} /></label>
    <label className="check"><input type="checkbox" name="active" defaultChecked={item?.active ?? true} />Tampilkan menu di katalog</label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary" disabled={busy}>{busy ? 'Memproses…' : 'Simpan menu'}</button>
  </form></Dialog>
}
function StockControl({ item }: { item: MenuItem }) {
  const { action } = useApp()
  async function adjust(delta: number) {
    await action('/seller/menu/' + item.id + '/stock','PATCH',{stock:item.stock + delta, version:item.version}, 'Stok diperbarui.')
  }
  return <form className="stock-form" onSubmit={e => {
    e.preventDefault()
    const value = Number(new FormData(e.currentTarget).get('stock'))
    void action('/seller/menu/' + item.id + '/stock','PATCH',{stock:value,version:item.version}, 'Stok diperbarui.')
  }}>
    <button type="button" className="plain" disabled={!item.stock} onClick={() => adjust(-1)} aria-label={'Kurangi stok ' + item.name}>−1</button>
    <input name="stock" type="number" min="0" required aria-label={'Stok ' + item.name} defaultValue={item.stock} />
    <button type="button" className="plain" onClick={() => adjust(1)} aria-label={'Tambah stok ' + item.name}>+1</button>
    <button className="button secondary">Simpan stok</button>
  </form>
}
export function MenuManager({ stockOnly = false, monitoring = false }: { stockOnly?: boolean; monitoring?: boolean }) {
  const { store, user, action } = useApp()
  const [query, setQuery] = useState('')
  const [params] = useSearchParams()
  const [seller, setSeller] = useState(store.stalls.find(s => s.id === params.get('stall'))?.sellerId ?? '')
  const [status,setStatus] = useState(''), [category,setCategory] = useState('')
  const [editing, setEditing] = useState<MenuItem | null | undefined>(undefined)
  const menu = store.menu.filter(m => (monitoring ? !seller || m.sellerId === seller : m.sellerId === user!.id) && (!category || category === m.category) && (!status || (m.active ? m.stock ? 'active' : 'empty' : 'inactive') === status) && m.name.toLowerCase().includes(query.trim().toLowerCase()))
  return <><Heading title={monitoring ? 'Pemantauan menu' : stockOnly ? 'Kelola stok' : 'Kelola menu'} action={!monitoring && !stockOnly && <button className="button primary" onClick={() => setEditing(null)}>Tambah menu</button>} />
    <div className="filters"><SearchBox label="Cari nama menu" value={query} set={setQuery} />
    <select aria-label="Kategori menu" value={category} onChange={e => setCategory(e.target.value)}><option value="">Semua kategori</option>{store.categories.map(c => <option key={c}>{c}</option>)}</select>
    <select aria-label="Status menu" value={status} onChange={e => setStatus(e.target.value)}><option value="">Semua status</option><option value="active">Aktif dengan stok</option><option value="empty">Habis</option><option value="inactive">Nonaktif</option></select>
    {monitoring && <select aria-label="Filter stan" value={seller} onChange={e => setSeller(e.target.value)}><option value="">Semua stan</option>{store.stalls.map(s => <option key={s.id} value={s.sellerId}>{s.name}</option>)}</select>}</div>
    {menu.length ? <div className="panel inventory">{menu.map(m => <article key={m.id} className="inventory-row">
      <FoodImage item={m} /><div><h3>{m.name}</h3><p>{m.category} · {rupiah(m.price)}</p><small>{m.stallName}</small></div>
      <span className="pill">{m.active ? stockLabel(m.stock) : 'Nonaktif'} · {m.stock} porsi</span>
      {!monitoring && (stockOnly ? <StockControl key={m.id + ':' + m.stock} item={m} /> : <div className="row-actions">
      <button className="button secondary" onClick={() => setEditing(m)}>Ubah</button>{m.active && <button className="plain danger" onClick={() => {
        if (window.confirm('Nonaktifkan ' + m.name + ' dari katalog?')) void action('/seller/menu/' + m.id,'DELETE',undefined, 'Menu dinonaktifkan.')
      }}>Nonaktifkan</button>}</div>)}
    </article>)}</div> : <Empty>Belum ada menu yang sesuai.</Empty>}
    {editing !== undefined && <Editor item={editing} close={() => setEditing(undefined)} />}</>
}
