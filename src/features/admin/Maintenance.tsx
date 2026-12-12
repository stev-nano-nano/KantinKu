import { useState } from 'react'
import { useApp } from '../../app/context'
import { Heading } from '../../components/Blocks'
import { request, type Account } from '../../data/api'
import { storeSchema } from '../../domain/store'

export function Maintenance() {
  const { user, reset } = useApp()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      const account = await request<Account | null>('/auth/session')
      if (account?.role !== 'admin' || account.id !== user?.id) {
        setMessage('Silakan masuk kembali sebagai administrator.')
        return
      }
      const raw = localStorage.getItem('kantinku:store:v1')
      if (!raw) { setMessage('Tidak ditemukan arsip lama di browser ini.'); return }
      const legacy = storeSchema.parse({ ...JSON.parse(raw), schemaVersion: 2 })
      const users = legacy.users.map(({ id, name, email, role, active }) => ({ id, name, email, role, active }))
      const url = URL.createObjectURL(new Blob([JSON.stringify({ ...legacy, users }, null, 2)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'kantinku-data-lama.json'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMessage('Salinan arsip berhasil dibuat.')
    } catch { setMessage('Arsip belum dapat disalin. Periksa koneksi dan gunakan browser tempat arsip disimpan.') }
    finally { setBusy(false) }
  }

  return <><Heading title="Pemeliharaan" />
    <section className="panel"><h2>Arsip versi lama</h2>
      <p>Unduh salinan akun dan transaksi yang pernah disimpan di browser ini. Simpan berkas di tempat privat.</p>
      <button className="button secondary" onClick={download} disabled={busy}>{busy ? 'Menyiapkan arsip…' : 'Unduh salinan lokal'}</button>
      {message && <p role="status">{message}</p>}
    </section>
    <section className="panel"><h2>Pulihkan data awal</h2><p>Tindakan ini mengganti akun, stan, menu, dan pesanan dengan data awal KantinKu. Semua pengguna akan keluar. Salinan cadangan dibuat terlebih dahulu.</p>
      <button className="button secondary danger" onClick={() => {
        if (window.confirm('Ganti semua data KantinKu dengan data awal dan keluarkan seluruh pengguna?')) void reset()
      }}>Pulihkan data awal</button></section>
  </>
}
