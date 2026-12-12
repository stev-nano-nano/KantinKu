import { describe, it, expect } from 'vitest'
import { createSeed, demoSellerId as seller } from '../../src/data/seed'
import { createRepository, storeKey } from '../../src/data/repository'
import { addAccount, authenticate, registration, sessionUser, toggleAccount } from '../../src/domain/accounts'
import { addItem, advanceOrder, cartOf, changeQuantity, checkout, listed, ownMenu, quote, saveMenu, setStock } from '../../src/domain/commerce'

const student = 'mahasiswa-demo'
const admin = 'admin-demo'
const menu = 'ayam-geprek'
const slot = 'istirahat-1'
const password = 'KantinDemo2026'
function basket() {
  const s = createSeed()
  addItem(s, student, menu, 2, 'Sambal terpisah')
  return s
}
describe('Akun dan sesi', () => {
  it.each(['student', 'seller'] as const)('registrasi dan autentikasi %s', async role => {
    const s = createSeed()
    const user = await registration(' Demo ', ' USER@example.test ', password, password, role)
    addAccount(s, user)
    expect(user.verifier).not.toBe(password)
    expect(user.name).toBe('Demo')
    expect((await authenticate(s, 'user@example.test', password)).role).toBe(role)
    expect(() => addAccount(s, user)).toThrow(/terdaftar/)
  })
  it.each([
    ['', 'u@example.test', password, password, 'seller'],
    ['Demo', 'abc', password, password, 'student'],
    ['Demo', 'u@example.test', 'short', 'short', 'student'],
    ['Demo', 'u@example.test', password, 'different', 'student'],
    ['Demo', 'u@example.test', password, password, 'admin']
  ])('menolak registrasi invalid untuk input %j / %j', async (name, email, pw, confirm, role) => {
    await expect(registration(name, email, pw, confirm, role)).rejects.toThrow()
  })
  it.each([
    ['TC-01', '', ''], ['TC-02', 'salah@example.test', 'salah'],
    ['TC-03', 'salah@example.test', password], ['TC-04', 'mahasiswa@kantinku.test', 'salah']
  ])('%s menolak kombinasi login', async (_, email, pw) => {
    await expect(authenticate(createSeed(), email, pw)).rejects.toThrow()
  })
  it('nonaktif menutup sesi dan reaktivasi tetap memerlukan login baru', async () => {
    const s = createSeed()
    const session = { userId: student, version: 0, generation: s.generation }
    expect(sessionUser(s, session)?.id).toBe(student)
    toggleAccount(s, admin, student)
    expect(sessionUser(s, session)).toBeUndefined()
    await expect(authenticate(s, 'mahasiswa@kantinku.test', password)).rejects.toThrow(/dinonaktifkan/)
    toggleAccount(s, admin, student)
    expect(sessionUser(s, session)).toBeUndefined()
    expect(await authenticate(s, 'mahasiswa@kantinku.test', password)).toBeDefined()
    expect(() => toggleAccount(s, student, seller)).toThrow()
    expect(() => toggleAccount(s, admin, admin)).toThrow()
  })
})
describe('Keranjang, checkout dan pemrosesan', () => {
  it.each([0, -1, 1.5, 16])('menolak jumlah %s', quantity => {
    expect(() => addItem(createSeed(), student, menu, quantity, '')).toThrow()
  })
  it('batas stok, akumulasi dan penghapusan', () => {
    const s = basket()
    addItem(s, student, menu, 13, '')
    expect(cartOf(s, student).items[0]?.quantity).toBe(15)
    expect(() => addItem(s, student, menu, 1, '')).toThrow()
    expect(() => changeQuantity(s, student, menu, 16)).toThrow()
    changeQuantity(s, student, menu, 0)
    expect(cartOf(s, student).items).toHaveLength(0)
  })
  it('menolak stan campuran tanpa membuang keranjang', () => {
    const s = basket()
    s.users.push({ ...s.users[1]!, id: 'stan-b' })
    s.menu.push({ ...s.menu[0]!, id: 'b', sellerId: 'stan-b' })
    expect(() => addItem(s, student, 'b', 1, '')).toThrow(/stan lain/)
    expect(cartOf(s, student).items).toHaveLength(1)
  })
  it('menolak menu habis, nonaktif dan penjual nonaktif', () => {
    const s = createSeed()
    const item = s.menu[0]!
    item.stock = 0
    expect(() => addItem(s, student, menu, 1, '')).toThrow()
    item.stock = 2; item.active = false
    expect(() => addItem(s, student, menu, 1, '')).toThrow()
    item.active = true; toggleAccount(s, admin, seller)
    expect(listed(s, item)).toBe(false)
  })
  it('menolak checkout kosong, tanpa slot atau slot tertutup', () => {
    const s = createSeed()
    expect(() => checkout(s, student, slot, quote(s, student))).toThrow(/kosong/)
    addItem(s, student, menu, 1, '')
    expect(() => checkout(s, student, '', quote(s, student))).toThrow(/waktu/)
    s.slots[0]!.available = false
    expect(() => checkout(s, student, slot, quote(s, student))).toThrow()
    expect(s.orders).toHaveLength(0)
  })
  it.each(['price', 'stock'] as const)('perubahan %s wajib ditinjau ulang', field => {
    const s = basket()
    const reviewed = quote(s, student)
    s.menu[0]![field]--
    expect(() => checkout(s, student, slot, reviewed)).toThrow(/berubah/)
    expect(s.orders).toHaveLength(0)
    expect(cartOf(s, student).items).toHaveLength(1)
  })
  it('stok terakhir tetap diperiksa setelah membuka keranjang', () => {
    const s = basket()
    setStock(s, seller, menu, 1)
    expect(() => checkout(s, student, slot, quote(s, student))).toThrow(/stok/)
    expect(s.menu[0]!.stock).toBe(1)
  })
  it('satu checkout, dua item, snapshot, riwayat status dan isolasi penjual', () => {
    const s = basket()
    addItem(s, student, 'es-teh', 1, '')
    const reviewed = quote(s, student)
    const id = checkout(s, student, slot, reviewed)
    expect(() => checkout(s, student, slot, reviewed)).toThrow(/kosong/)
    expect(s.menu[0]!.stock).toBe(13)
    const order = s.orders[0]!
    expect(order).toMatchObject({ id, studentId: student, sellerId: seller, total: 41000, status: 'waiting' })
    expect(order.items[0]!.note).toBe('Sambal terpisah')
    s.users.push({ ...s.users[1]!, id: 'lain' })
    expect(() => advanceOrder(s, 'lain', id, 'processing')).toThrow()
    expect(() => advanceOrder(s, admin, id, 'processing')).toThrow()
    expect(() => advanceOrder(s, seller, id, 'ready')).toThrow()
    advanceOrder(s, seller, id, 'processing')
    expect(() => advanceOrder(s, seller, id, 'waiting')).toThrow()
    advanceOrder(s, seller, id, 'ready')
    advanceOrder(s, seller, id, 'completed')
    expect(order.completedAt).toBeTruthy()
    expect(order.history?.map(h => h.status)).toEqual(['waiting', 'processing', 'ready', 'completed'])
    ownMenu(s, seller, menu).active = false
    s.menu[0]!.price = 25000
    expect(order.items[0]!.unitPrice).toBe(18000)
  })
  it('role, kepemilikan, dan validasi angka pada menu', () => {
    const s = createSeed()
    const item = s.menu[0]!
    s.users.push({ ...s.users[1]!, id: 'lain' })
    expect(() => setStock(s, 'lain', menu, 2)).toThrow()
    expect(() => setStock(s, student, menu, 2)).toThrow()
    expect(() => addItem(s, seller, menu, 1, '')).toThrow()
    for (const invalid of [-1, 2.5, NaN]) {
      expect(() => setStock(s, seller, menu, invalid)).toThrow()
      expect(() => saveMenu(s, seller, menu, { ...item, price: invalid })).toThrow()
    }
    expect(() => saveMenu(s, seller, menu, { ...item, name: ' ' })).toThrow()
  })
  it('formulir menu lama tidak mengembalikan stok yang sudah terjual', () => {
    const s = basket()
    const draft = structuredClone(s.menu[0]!)
    checkout(s, student, slot, quote(s, student))
    expect(() => saveMenu(s, seller, menu, { ...draft, name: 'Nama baru' }, draft)).toThrow(/berubah/)
    expect(s.menu[0]!.stock).toBe(13)
    expect(s.menu[0]!.name).toBe('Nasi Ayam Geprek')
  })
})
it('migrasi V0.1 mempertahankan data, memberi akun demo akses dan menulis sekali', async () => {
  const old = createSeed()
  old.menu[0]!.stock = 9
  const legacy = { schemaVersion: 1, menu: old.menu, carts: [{ studentId: student, items: [{ menuId: menu, quantity: 1 }] }], orders: [], slots: old.slots,
    users: old.users.filter(u => u.role !== 'admin').map(({ id, name, role, email }) => ({id, name, role, email})) }
  const map = new Map([[storeKey, JSON.stringify(legacy)]])
  let writes = 0
  const repo = createRepository(() => ({ getItem: k => map.get(k) ?? null, setItem: (k, v) => { writes++; map.set(k, v) } }))
  const s = repo.load()
  expect(s.schemaVersion).toBe(2)
  expect(s.carts).toEqual(legacy.carts)
  expect(s.menu[0]!.stock).toBe(9)
  expect((await authenticate(s, 'admin@kantinku.test', password)).role).toBe('admin')
  repo.load()
  expect(writes).toBe(1)
})
