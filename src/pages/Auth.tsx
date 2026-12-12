import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../app/context'
import { BrandLogo } from '../components/Brand'

function Password({ name, label, fresh }: { name: string; label: string; fresh: boolean }) {
  const [show, setShow] = useState(false)
  return <div className="field"><label htmlFor={name}>{label}</label><div className="password">
    <input required id={name} name={name} type={show ? 'text' : 'password'} autoComplete={fresh ? 'new-password' : 'current-password'} />
    <button aria-label={(show ? 'Sembunyikan ' : 'Tampilkan ') + label.toLowerCase()} aria-pressed={show} type="button" onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
  </div></div>
}
export function Auth({ signup = false, admin = false }: { signup?: boolean; admin?: boolean }) {
  const { user, login, register } = useApp()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [role, setRole] = useState<'student' | 'seller' | 'admin'>(admin ? 'admin' : params.get('role') === 'seller' ? 'seller' : 'student')
  const menu = params.get('menu')
  const destination = (accountRole: string) => accountRole === 'student' && menu ? '/student/menu/' + encodeURIComponent(menu) : '/' + accountRole
  if (user && !busy) return <Navigate replace to={destination(user.role)} />
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const data = new FormData(e.currentTarget)
    const val = (key: string) => String(data.get(key) ?? '')
    setError(''); setBusy(true)
    try {
      if (signup) {
        await register(val('name'), val('email'), val('password'), val('confirm'), role)
        const next = new URLSearchParams(params); next.set('role', role)
        navigate('/login?' + next.toString(), { replace: true })
      } else {
        const data = await login(val('email'), val('password'), role)
        navigate(destination(data.user!.role), { replace: true })
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Akun tidak dapat diproses.'
      setError(message)
    } finally { setBusy(false) }
  }
  return <div className="auth-bg"><form className="auth-card form-grid" onSubmit={submit} noValidate>
    <BrandLogo />
    <h1>{admin ? 'Masuk Administrator' : signup ? 'Daftar akun KantinKu' : 'Masuk ke KantinKu'}</h1>
    {params.get('order') && !signup && <p className="confirmation">Silakan masuk menggunakan akun mahasiswa untuk melakukan pemesanan.</p>}
    {!admin && <label>Jenis akun<select name="role" value={role} onChange={e => setRole(e.target.value === 'seller' ? 'seller' : 'student')}>
      <option value="student">{signup ? 'Mahasiswa' : 'Masuk sebagai Mahasiswa'}</option><option value="seller">{signup ? 'Penjual' : 'Masuk sebagai Penjual'}</option></select></label>}
    {signup && <label>Nama pengguna<input name="name" autoComplete="name" maxLength={100} required /></label>}
    <label>Email<input type="email" name="email" autoComplete="username" required /></label>
    <Password name="password" label="Kata sandi" fresh={signup} />
    {signup && <Password name="confirm" label="Konfirmasi kata sandi" fresh />}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button primary" disabled={busy}>{busy ? 'Sedang memproses…' : signup ? 'Buat akun' : 'Masuk'}</button>
    {!admin && <p>{signup ? 'Sudah punya akun? ' : 'Belum punya akun? '}<Link className="text-link" to={(signup ? '/login' : '/register') + '?' + params.toString()}>{signup ? 'Masuk' : 'Daftar akun'}</Link></p>}
    {signup && <small>Gunakan kata sandi sepanjang 8–128 karakter.</small>}
  </form></div>
}
