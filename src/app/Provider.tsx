import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { request, type View } from '../data/api'
import type { Role } from '../domain/store'
import { Application } from './context'

export function Provider() {
  const [store, setStore] = useState<View | null>(null)
  const [problem, setProblem] = useState('')
  const [toast, setToast] = useState<{ message: string; error: boolean } | null>(null)
  const sequence = useRef(0)
  const { pathname } = useLocation()
  const notify = useCallback((message: string, error = false) => setToast({ message, error }), [])
  const refresh = useCallback(async () => {
    const ticket = ++sequence.current
    try {
      const data = await request<View>('/view')
      if (ticket === sequence.current) { setStore(data); setProblem('') }
      return data
    } catch (error) {
      if (ticket === sequence.current) setProblem('KantinKu belum dapat dihubungi. Periksa koneksi Anda, lalu coba lagi.')
      throw error
    }
  }, [])
  useEffect(() => {
    const reload = () => { if (!document.hidden) void refresh().catch(() => {}) }
    reload()
    const timer = window.setInterval(reload, 3000)
    window.addEventListener('focus', reload)
    document.addEventListener('visibilitychange', reload)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', reload); document.removeEventListener('visibilitychange', reload) }
  }, [refresh, pathname])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 6500)
    return () => window.clearTimeout(timer)
  }, [toast])
  async function action<T>(path: string, method: string, body: unknown, success: string, onError?: (message: string) => void) {
    try {
      const value = await request<T>(path, method, body)
      await refresh()
      notify(success)
      return value
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Perubahan gagal disimpan.'
      notify(message, true); onError?.(message)
      await refresh().catch(() => {})
    }
  }
  async function login(email: string, password: string, role: Role) {
    await request('/auth/login', 'POST', { email, password, role })
    const data = await refresh()
    notify('Berhasil masuk sebagai ' + data.user?.name + '.')
    return data
  }
  async function register(name: string, email: string, password: string, confirm: string, role: Role) {
    await request('/auth/register', 'POST', { name, email, password, confirm, role })
    notify('Akun berhasil dibuat. Silakan masuk.')
  }
  async function logout() { await action('/auth/logout', 'POST', undefined, 'Anda telah keluar.') }
  async function reset() { await action('/admin/reset', 'POST', { confirm: 'RESET' }, 'Data awal KantinKu berhasil dipulihkan.') }
  if (!store || problem) return <section className="frame inner-page"><p role="status">{problem || 'Membuka data kantin…'}</p>
    {problem && <button className="button secondary" onClick={() => void refresh().catch(() => {})}>Coba lagi</button>}</section>
  return <Application.Provider value={{ store, user: store.user, action, login, register, logout, reset, notify }}>
    <Outlet />{toast && <div className={'toast ' + (toast.error ? 'error' : '')} role={toast.error ? 'alert' : 'status'}>{toast.message}
      <button onClick={() => setToast(null)} aria-label="Tutup pemberitahuan">×</button></div>}
  </Application.Provider>
}
