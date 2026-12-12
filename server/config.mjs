import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
export const hosted = manifest.kantinkuHosting === true || process.env.NODE_ENV === 'production'
const releaseRoot = realpathSync.native(fileURLToPath(new URL('../', import.meta.url)))

function canonical(path) {
  if (existsSync(path)) return realpathSync.native(path)
  if (dirname(path) === path) throw new Error('Volume penyimpanan privat tidak tersedia.')
  return join(canonical(dirname(path)), basename(path))
}

export function privatePath(path) {
  if (!path || !isAbsolute(path)) throw new Error('Gunakan lokasi penyimpanan privat dengan path absolut.')
  const resolved = canonical(resolve(path))
  const subpath = relative(releaseRoot, resolved)
  if (!(isAbsolute(subpath) || subpath === '..' || subpath.startsWith('..' + sep))) {
    throw new Error('Simpan database dan cadangan di luar direktori rilis aplikasi.')
  }
  return resolved
}

export function publicOrigin(value = process.env.KANTINKU_ORIGIN) {
  let url
  try { url = new URL(value) } catch { throw new Error('Atur KANTINKU_ORIGIN ke alamat HTTPS situs.') }
  if (url.protocol !== 'https:' || url.username || url.password || url.origin + '/' !== url.href) {
    throw new Error('KANTINKU_ORIGIN harus berupa origin HTTPS tanpa path atau kredensial.')
  }
  return url.origin
}

export function listenAddress(env = process.env, lan = false) {
  const port = Number(env.PORT ?? 4173)
  if (!Number.isInteger(port) || port < 0 || port > 65535 || env.PORT === '') throw new Error('PORT tidak valid.')
  return { host: env.IP || env.HOST || (lan ? '0.0.0.0' : '127.0.0.1'), port }
}
