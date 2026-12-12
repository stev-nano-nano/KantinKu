import { z } from 'zod'
import type { Role, Store, User } from './store'

export const roleNames: Record<Role, string> = { student: 'Mahasiswa', seller: 'Penjual', admin: 'Administrator' }
export type Session = { userId: string; version: number; generation: string }

export function recordActivity(store: Store, message: string) {
  store.activity.unshift({ at: new Date().toISOString(), message })
  store.activity = store.activity.slice(0, 100)
}

export function sessionUser(store: Store, session: Session | null) {
  if (!session || session.generation !== store.generation) return undefined
  return store.users.find(u => u.id === session.userId && u.active && u.sessionVersion === session.version)
}
export function requireRole(store: Store, id: string, role: Role) {
  const user = store.users.find(u => u.id === id && u.active && u.role === role)
  if (!user) throw new Error('Akun ini tidak memiliki akses untuk tindakan tersebut.')
  return user
}
async function passwordHash(password: string, salt: string) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt: enc.encode(salt) }, key, 256)
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function registration(name: string, email: string, password: string, confirmation: string, role: string): Promise<User> {
  email = email.trim().toLowerCase()
  if (!name.trim() || !email || !password || !confirmation) throw new Error('Lengkapi seluruh kolom pendaftaran.')
  if (!z.email().safeParse(email).success) throw new Error('Format email tidak valid.')
  if (password.length < 8) throw new Error('Gunakan minimal 8 karakter untuk kata sandi demo.')
  if (password !== confirmation) throw new Error('Konfirmasi kata sandi tidak cocok.')
  if (role !== 'student' && role !== 'seller') throw new Error('Pilih peran mahasiswa atau penjual.')
  const salt = crypto.randomUUID()
  return { id: crypto.randomUUID(), name: name.trim(), role, email, salt,
    verifier: await passwordHash(password, salt), active: true, sessionVersion: 0 }
}

export function addAccount(store: Store, person: User) {
  if (person.role === 'admin') throw new Error('Pendaftaran administrator tidak tersedia.')
  if (store.users.some(u => u.email.toLowerCase() === person.email)) throw new Error('Email tersebut sudah terdaftar.')
  store.users.push(person)
  recordActivity(store, roleNames[person.role] + ' baru · ' + person.name)
}

export async function authenticate(store: Store, email: string, password: string) {
  if (!email.trim() || !password) throw new Error('Isi email dan kata sandi.')
  const user = store.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!user?.salt || !user.verifier || await passwordHash(password, user.salt) !== user.verifier) {
    throw new Error('Email atau kata sandi salah.')
  }
  if (!user.active) throw new Error('Akun ini dinonaktifkan. Hubungi administrator demo.')
  return user
}

export function toggleAccount(store: Store, actor: string, target: string, expectedActive?: boolean) {
  requireRole(store, actor, 'admin')
  const account = store.users.find(u => u.id === target && u.role !== 'admin')
  if (!account) throw new Error('Akun mahasiswa atau penjual tidak ditemukan.')
  if (expectedActive !== undefined && account.active !== expectedActive) throw new Error('Status akun sudah berubah. Tinjau kembali.')
  account.active = !account.active
  account.sessionVersion++
  recordActivity(store, account.name + (account.active ? ' diaktifkan' : ' dinonaktifkan'))
}
