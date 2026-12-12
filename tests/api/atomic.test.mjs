import test from 'node:test'
import assert from 'node:assert/strict'
import { serve,client,login,prepare } from './helpers.mjs'
test('ATOMIC · kegagalan tulis item kedua membatalkan kedua pesanan, stok dan riwayat',async t=>{
  const {base,db}=await serve(t), student=client(base)
  await login(student,'student')
  await student('/cart/items','POST',{menuId:'ayam-geprek',quantity:2})
  const body=await prepare(student,'es-teh')
  // Reproduce a storage write failure only in the disposable SQLite fixture.
  db.exec("CREATE TEMP TRIGGER stop_second BEFORE INSERT ON order_items WHEN NEW.menuId='es-teh' BEGIN SELECT RAISE(ABORT,'fixture'); END")
  await student('/orders','POST',body,500)
  assert.equal((await student('/cart')).items.length,2)
  assert.equal((await student('/menu/ayam-geprek')).stock,15)
  assert.equal((await student('/menu/es-teh')).stock,30)
  for(const table of ['orders','order_items','order_status_history','checkouts']) assert.equal(db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n,0)
  db.exec('DROP TRIGGER stop_second')
  assert.equal((await student('/orders','POST',body,201)).length,2)
})
