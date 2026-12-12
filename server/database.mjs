import { DatabaseSync, backup } from 'node:sqlite'
import { mkdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes, randomUUID } from 'node:crypto'
import { hosted, privatePath } from './config.mjs'
import { seedHash, now, ensure } from './security.mjs'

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
  for (const [id,role,name,email] of [
    ['mahasiswa-demo','student','Mahasiswa Demo','mahasiswa@kantinku.test'],
    ['stan-03','seller','Penjual Sejahtera','penjual@kantinku.test'],
    ['penjual-minum','seller','Penjual Segar','minuman@kantinku.test'],
    ['admin-demo','admin','Administrator Demo','admin@kantinku.test']
  ]) {
    if (!db.prepare('SELECT 1 FROM users WHERE id=?').get(id)) {
      const hash = production
        ? credentialHashes.get(id) ?? (role === 'admin' ? null : seedHash(randomBytes(32).toString('hex')))
        : seedHash('KantinDemo2026')
      ensure(hash,400,'Kredensial administrator diperlukan untuk inisialisasi.')
      db.prepare('INSERT INTO users VALUES(?,?,?,?,?,1,?,?)').run(id,role,name,email,hash,at,at)
    }
  }
  for (const [id,seller,name,description,location,image] of [
    ['dapur-sejahtera','stan-03','Kantin Sejahtera','Nasi dan mi hangat untuk makan siang kampus.','Area kantin · Stan 03','geprek'],
    ['kedai-segar','penjual-minum','Kedai Segar','Teh dan minuman dingin untuk jeda kuliah.','Area kantin · Stan 01','teh']
  ]) db.prepare('INSERT OR IGNORE INTO stalls VALUES(?,?,?,?,?,?,?,1,1,?,?)').run(id,seller,name,description,location,'08.00–16.00 WIB',image,at,at)
  for (const category of ['Makanan','Minuman','Camilan']) db.prepare('INSERT OR IGNORE INTO categories VALUES(?)').run(category)
  for (const [id,stall,name,desc,category,price,stock,image] of [
    ['ayam-geprek','dapur-sejahtera','Nasi Ayam Geprek','Ayam krispi, sambal bawang, nasi dan lalapan.','Makanan',18000,15,'geprek'],
    ['mie-ayam','dapur-sejahtera','Mie Ayam Jamur','Mi dengan tumis ayam kecap, jamur, dan sawi.','Makanan',15000,8,'mie'],
    ['es-teh','kedai-segar','Es Teh Manis Jumbo','Teh melati manis dengan es batu.','Minuman',5000,30,'teh'],
    ['teh-tawar','kedai-segar','Es Teh Tawar','Teh melati dingin tanpa gula.','Minuman',4000,0,'teh']
  ]) db.prepare('INSERT OR IGNORE INTO menu_items VALUES(?,?,?,?,?,?,?,?,1,1,?,?)').run(id,stall,name,desc,category,price,stock,image,at,at)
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
        for (const [id,key] of [['admin-demo','ADMIN'],['mahasiswa-demo','STUDENT'],['stan-03','SEJAHTERA'],['penjual-minum','SEGAR']]) {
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
    const credentials=db.prepare("SELECT id,passwordHash FROM users WHERE id IN ('admin-demo','mahasiswa-demo','stan-03','penjual-minum')").all()
    for (const table of [...tables].reverse()) db.exec('DELETE FROM '+table)
    seed(db,new Map(credentials.map(row=>[row.id,row.passwordHash])))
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
