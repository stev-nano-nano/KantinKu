import assert from 'node:assert/strict'
import test from 'node:test'
import { seed, transaction } from '../../server/database.mjs'
import { client, login, prepare, serve } from './helpers.mjs'

test('Katalog UAT · enam penjual, stok, harga dan gambar konsisten untuk setiap peran', async t => {
  const { base } = await serve(t)
  const guest = client(base), student = client(base), admin = client(base)
  await login(student, 'student')
  await login(admin, 'admin')
  const view = await guest('/view')
  assert.equal(view.stalls.length, 6)
  assert.equal(new Set(view.menu.map(item => item.name)).size, 60)
  assert.deepEqual(view.categories, ['Makanan Berat', 'Makanan Ringan', 'Minuman', 'Paket Hemat', 'Sarapan'])
  assert.deepEqual(await student('/menu'), view.menu)
  assert.deepEqual(await admin('/menu'), view.menu)
  const sellers = (await admin('/view')).users.filter(user => user.role === 'seller')
  assert.equal(sellers.length, 6)
  assert.equal(new Set(view.stalls.map(stall => stall.sellerId)).size, 6)
  for (const stall of view.stalls) {
    assert.ok(stall.description && stall.hours && stall.location && stall.imagePath)
    const seller = client(base)
    const owner = sellers.find(user => user.id === stall.sellerId)
    await login(seller, 'seller', owner.email)
    const items = (await student('/stalls/' + stall.id)).menu
    assert.equal(items.length, 10)
    assert.deepEqual(await seller('/menu'), items)
    assert.ok(items.some(item => item.stock > 5))
    assert.ok(items.some(item => item.stock > 0 && item.stock <= 5))
    assert.ok(items.some(item => item.stock === 0))
    for (const item of items) {
      assert.equal(item.stallId, stall.id)
      assert.equal(item.sellerId, owner.id)
      assert.equal(item.orderable, item.stock > 0)
      assert.ok(item.description && item.imagePath && view.categories.includes(item.category))
      assert.ok(item.price >= 3000 && item.price <= 30000)
    }
  }
})

test('Pengisian ulang mempertahankan perubahan penjual, pesanan, stok dan isi keranjang', async t => {
  const { base, db } = await serve(t)
  const student = client(base), seller = client(base), admin = client(base)
  await login(student, 'student')
  await login(seller, 'seller', 'jajan@kantinku.test')
  await login(admin, 'admin')
  const item = await seller('/menu/dimsum')
  const { name, description, category, stock, imagePath, active, version } = item
  await seller('/seller/menu/dimsum', 'PUT', { name, description, category, price: 13000, stock, imagePath, active, version })
  await student('/orders', 'POST', await prepare(student, 'dimsum'), 201)
  await prepare(student, 'nasi-uduk')
  const before = await admin('/view')
  const cart = await student('/cart')
  transaction(db, () => seed(db))
  transaction(db, () => seed(db))
  assert.deepEqual(await admin('/view'), before)
  assert.deepEqual(await student('/cart'), cart)
  const saved = await seller('/menu/dimsum')
  assert.equal(saved.stock, 1)
  assert.equal(saved.price, 13000)
  assert.equal(saved.imagePath, imagePath)
  assert.equal((await seller('/orders'))[0].total, 13000)
  assert.equal(db.prepare('PRAGMA foreign_key_check').get(), undefined)
})
