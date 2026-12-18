import { DatabaseSync, backup } from 'node:sqlite'
import { mkdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes, randomUUID } from 'node:crypto'
import { hosted, privatePath } from './config.mjs'
import { seedHash, now, ensure } from './security.mjs'
import { demoAccounts, demoStalls } from './demo-catalog.mjs'

export const defaultFile = fileURLToPath(new URL('../var/kantinku.sqlite', import.meta.url))
const migration = readFileSync(new URL('./migrations/001-initial.sql', import.meta.url), 'utf8')
export const tables = ['users','stalls','categories','menu_items','pickup_slots','carts','cart_items','checkouts','orders','order_items','order_status_history','sessions','login_limits','audit_logs']
export function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE')
  try { const result = fn(); db.exec('COMMIT'); return result }
  catch (err) { db.exec('ROLLBACK'); throw err }
}
// Marks databases initialized for hosting, without changing the version 1 schema.
const hostingId = 0x4b4e544b
export const isHostedDatabase = db => db.prepare('PRAGMA application_id').get().application_id === hostingId

export function seed(db, credentialHashes=new Map()) {
  const production = isHostedDatabase(db)
  const at = now()
  for (const { id, role, name, email } of demoAccounts) {
    if (!db.prepare('SELECT 1 FROM users WHERE id=?').get(id)) {
      const hash = production
        ? credentialHashes.get(id) ?? (role === 'admin' ? null : seedHash(randomBytes(32).toString('hex')))
        : seedHash('KantinDemo2026')
      ensure(hash,400,'Kredensial administrator diperlukan untuk inisialisasi.')
      db.prepare('INSERT INTO users VALUES(?,?,?,?,?,1,?,?)').run(id,role,name,email,hash,at,at)
    }
  }
  const addStall = db.prepare(`INSERT INTO stalls
    (id,sellerId,name,description,location,hours,imagePath,active,open,createdAt,updatedAt)
    VALUES(?,?,?,?,?,?,?,1,1,?,?) ON CONFLICT(id) DO NOTHING`)
  const addCategory = db.prepare('INSERT OR IGNORE INTO categories VALUES(?)')
  const addDish = db.prepare(`INSERT INTO menu_items
    (id,stallId,name,description,category,price,stock,imagePath,active,version,createdAt,updatedAt)
    VALUES(?,?,?,?,?,?,?,?,1,1,?,?) ON CONFLICT(id) DO NOTHING`)
  for (const stall of demoStalls) {
    addStall.run(stall.id, stall.seller.id, stall.name, stall.description, stall.location, stall.hours, stall.id, at, at)
    for (const item of stall.menu) {
      addCategory.run(item.category)
      addDish.run(item.id, stall.id, item.name, item.description, item.category, item.price, item.stock, item.imagePath, at, at)
    }
  }
  // Upgrade only the original demo labels and default photos, preserving inventory and seller edits.
  db.exec(`
    UPDATE stalls SET imagePath=id WHERE createdAt=updatedAt AND
      ((id='dapur-sejahtera' AND imagePath='geprek') OR (id='kedai-segar' AND imagePath='teh'));
    UPDATE menu_items SET imagePath='teh-tawar' WHERE id='teh-tawar' AND imagePath='teh' AND version=1;
    UPDATE menu_items SET category='Makanan Berat' WHERE category='Makanan' AND stallId='dapur-sejahtera'
      AND ((id='ayam-geprek' AND name='Nasi Ayam Geprek') OR (id='mie-ayam' AND name='Mie Ayam Jamur'));
    DELETE FROM categories WHERE name IN ('Makanan','Camilan')
      AND NOT EXISTS (SELECT 1 FROM menu_items WHERE category=categories.name);
  `)
  for (const [id,label] of [['istirahat-1','12.00 WIB'],['istirahat-2','12.15 WIB']]) db.prepare('INSERT OR IGNORE INTO pickup_slots VALUES(?,?,1)').run(id,label)
}
export function openDatabase(file = process.env.KANTINKU_DB || defaultFile, { production=hosted, initialize=false } = {}) {
  if (production) {
    file = privatePath(file)
    ensure(initialize || existsSync(file),400,'Database hosting belum tersedia. Jalankan inisialisasi secara eksplisit.')
  }
  if (file !== ':memory:') mkdirSync(dirname(resolve(file)), { recursive:true, mode:0o700 })
  const db = new DatabaseSync(file)
  try {
    const version = db.prepare('PRAGMA user_version').get().user_version
    const fresh = !version && !db.prepare("SELECT 1 FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' LIMIT 1").get()
    if (!(fresh && (!production || initialize))) {
      ensure(version === 1 && isHostedDatabase(db) === production,409,'Versi atau asal database tidak sesuai. Periksa lokasi database.')
    }
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000')
    db.exec(production ? 'PRAGMA journal_mode=DELETE; PRAGMA synchronous=FULL; PRAGMA cache_size=-2048' : 'PRAGMA journal_mode=WAL')
    if (!fresh) return db
    transaction(db, () => {
      // A concurrent initializer may have finished while this connection waited for its lock.
      if (db.prepare('PRAGMA user_version').get().user_version === 1) {
        ensure(isHostedDatabase(db) === production,409,'Asal database tidak sesuai.')
        return
      }
      const hashes = new Map()
      if (production) {
        const used = new Set()
        for (const { id, key } of demoAccounts) {
          const password = process.env['KANTINKU_'+key+'_PASSWORD']
          if (!password && key !== 'ADMIN') continue
          ensure(password && password.length >= 16 && password.length <= 128 && !password.includes('KantinDemo2026') && !used.has(password),400,
            'Inisialisasi memerlukan kata sandi unik 16–128 karakter untuk '+key+'.')
          hashes.set(id,seedHash(password))
          used.add(password)
        }
        db.exec('PRAGMA application_id='+hostingId)
      }
      db.exec(migration); seed(db,hashes); db.exec('PRAGMA user_version=1')
    })
    return db
  } catch (error) { db.close(); throw error }
}
export function logActivity(db, actorId, message) {
  db.prepare('INSERT INTO audit_logs(actorId,message,at) VALUES(?,?,?)').run(actorId,message,now())
}
export async function backupDatabase(db, file) {
  if (isHostedDatabase(db)) file=privatePath(file)
  ensure(!existsSync(file),409,'Lokasi tujuan backup sudah ada.')
  mkdirSync(dirname(resolve(file)), {recursive:true})
  await backup(db,file)
  return file
}
export function safetyCopy(file) {
  return join(dirname(resolve(file)), 'backups', 'kantinku-' + Date.now() + '-' + randomUUID() + '.sqlite')
}
export async function resetDatabase(db, file) {
  if (file !== ':memory:') await backupDatabase(db,safetyCopy(file))
  transaction(db, () => {
    const findHash = db.prepare('SELECT passwordHash FROM users WHERE id=?')
    const credentials = new Map(demoAccounts.map(({ id }) => [id, findHash.get(id)?.passwordHash]))
    for (const table of [...tables].reverse()) db.exec('DELETE FROM '+table)
    seed(db,credentials)
  })
}
export async function restoreDatabase(db, file, source) {
  if (isHostedDatabase(db)) source=privatePath(source)
  ensure(existsSync(source) && resolve(source)!==resolve(file),400,'Pilih file backup yang berbeda dari database aktif.')
  const check = new DatabaseSync(source,{readOnly:true})
  try {
    ensure(isHostedDatabase(check) === isHostedDatabase(db),400,'Asal backup dan database tujuan berbeda.')
    ensure(check.prepare('PRAGMA user_version').get().user_version===1 && check.prepare('PRAGMA integrity_check').get().integrity_check==='ok' &&
      !check.prepare('PRAGMA foreign_key_check').get(),400,'Backup tidak cocok atau rusak.')
    for (const table of tables) check.prepare('SELECT * FROM '+table+' LIMIT 0').all()
  } finally { check.close() }
  await backupDatabase(db,safetyCopy(file))
  db.prepare('ATTACH DATABASE ? AS saved').run(resolve(source))
  try {
    transaction(db, () => {
      for (const table of [...tables].reverse()) db.exec('DELETE FROM main.'+table)
      for (const table of tables.filter(t=> !['sessions','login_limits'].includes(t))) db.exec('INSERT INTO main.'+table+' SELECT * FROM saved.'+table)
    })
  } finally { db.exec('DETACH DATABASE saved') }
}
