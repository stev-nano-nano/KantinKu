import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="frame inner-page">
      <p className="eyebrow">404</p>
      <h1>Halaman tidak ditemukan</h1>
      <p className="intro">Alamat ini belum tersedia di KantinKu.</p>
      <Link className="button primary" to="/">Kembali ke beranda</Link>
    </div>
  )
}
