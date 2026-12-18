import { randomBytes, scrypt, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { z } from 'zod'
import { demoImages } from './demo-catalog.mjs'

export class Problem extends Error {
  constructor(status, message) { super(message); this.status = status }
}
export function ensure(condition, status, message) {
  if (!condition) throw new Problem(status, message)
}
export const now = () => new Date().toISOString()
export const digest = value => createHash('sha256').update(value).digest('hex')
const derive = promisify(scrypt)
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = await derive(password, salt, 64)
  return salt + ':' + hash.toString('hex')
}
export function seedHash(password) {
  const salt = randomBytes(16).toString('hex')
  return salt + ':' + scryptSync(password, salt, 64).toString('hex')
}
export async function matches(password, stored) {
  const [salt, hash] = stored.split(':')
  return timingSafeEqual(await derive(password, salt, 64), Buffer.from(hash, 'hex'))
}
export const nameField = z.string().trim().min(1).max(100)
export const emailField = z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(254))
export const passwordField = z.string().min(8).max(128)
export const imageField = z.string().max(470000).refine(value =>
  demoImages.has(value) || /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(value), 'Gambar tidak valid.')
export function parse(schema, input) {
  const result = schema.safeParse(input)
  if (!result.success) {
    const field = result.error.issues[0]?.path[0]
    const labels = {
      email: 'alamat email', password: 'kata sandi', confirm: 'konfirmasi kata sandi',
      oldPassword: 'kata sandi lama', name: 'nama', role: 'jenis akun', description: 'deskripsi',
      hours: 'jam operasional', location: 'lokasi', imagePath: 'foto', category: 'kategori',
      price: 'harga', stock: 'stok', quantity: 'jumlah porsi', note: 'catatan', slotId: 'waktu pengambilan'
    }
    const label = Object.hasOwn(labels, field) ? labels[field] : null
    throw new Problem(400, label ? 'Periksa kembali ' + label + ' Anda.' : 'Periksa kembali isian Anda dan coba lagi.')
  }
  return result.data
}
export const cookieName = 'kantinku_sid'
export function rawSession(req) {
  const match = (req.headers.cookie ?? '').match(/(?:^|;\s*)kantinku_sid=([a-f0-9]{64})(?:;|$)/)
  return match?.[1]
}
export function currentUser(db, req) {
  const token = rawSession(req)
  if (!token) return null
  return db.prepare('SELECT u.id,u.name,u.email,u.role,u.active FROM sessions s JOIN users u ON u.id=s.userId WHERE s.digest=? AND s.expiresAt>? AND u.active=1').get(digest(token), Date.now()) ?? null
}
export function guard(...roles) {
  return (req, res, next) => {
    ensure(req.actor, 401, 'Sesi berakhir. Silakan masuk kembali.')
    ensure(!roles.length || roles.includes(req.actor.role), 403, 'Akses tidak sesuai peran akun.')
    next()
  }
}
export function writeProtection(req, res, next) {
  if (!['GET','HEAD','OPTIONS'].includes(req.method)) {
    const origin = req.get('Origin')
    const allowed = req.app.locals.publicOrigin
    const sameOrigin = allowed ? origin === allowed : !origin || origin === req.protocol + '://' + req.get('host')
    ensure(req.get('X-KantinKu-Request') === '1' && sameOrigin,
      403, 'Permintaan tidak berasal dari aplikasi KantinKu.')
  }
  next()
}
export const cookieOptions = req => ({httpOnly:true,sameSite:'strict',secure:!!req.app.locals.publicOrigin || req.secure,path:'/'})
export function issueSession(db, req, res, userId) {
  const previous = rawSession(req)
  if (previous) db.prepare('DELETE FROM sessions WHERE digest=?').run(digest(previous))
  const token = randomBytes(32).toString('hex')
  const lifetime = 8 * 60 * 60 * 1000
  db.prepare('DELETE FROM sessions WHERE expiresAt<=?').run(Date.now())
  db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(digest(token), userId, Date.now()+lifetime, now())
  res.cookie(cookieName, token, { ...cookieOptions(req), maxAge:lifetime })
}
