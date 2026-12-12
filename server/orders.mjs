import { randomUUID } from 'node:crypto'
import { ensure,now } from './security.mjs'
import { transaction,logActivity } from './database.mjs'
import { menuQuery,cartView } from './read-model.mjs'

export const stages=['waiting','processing','ready','completed']
function touch(db, student) {
  db.prepare('INSERT INTO carts(studentId,revision,updatedAt) VALUES(?,?,?) ON CONFLICT(studentId) DO UPDATE SET revision=excluded.revision,updatedAt=excluded.updatedAt').run(student,randomUUID(),now())
}
function checkItem(db, menuId, qty) {
  const item=db.prepare(menuQuery+' WHERE m.id=?').get(menuId)
  ensure(item?.orderable && item.stock>0,409,'Menu habis, stan tutup, atau menu tidak tersedia.')
  ensure(qty>0 && qty<=item.stock,409,'Jumlah harus positif dan tidak boleh melebihi stok.')
  return item
}
export function editCart(db,id,menuId,qty,note,mode) {
  transaction(db,()=>{
    const existing=db.prepare('SELECT * FROM cart_items WHERE studentId=? AND menuId=?').get(id,menuId)
    if(mode!=='add') ensure(existing,404,'Item keranjang tidak ditemukan.')
    touch(db,id)
    if(mode==='remove') { db.prepare('DELETE FROM cart_items WHERE studentId=? AND menuId=?').run(id,menuId);return }
    const quantity=mode==='add' ? (existing?.quantity ?? 0)+qty : qty
    checkItem(db,menuId,quantity)
    db.prepare(`INSERT INTO cart_items VALUES(?,?,?,?) ON CONFLICT(studentId,menuId)
      DO UPDATE SET quantity=excluded.quantity,note=excluded.note`).run(id,menuId,quantity,note || existing?.note || '')
  })
}
export function chooseSlot(db,id,slot) {
  transaction(db,()=>{
    ensure(db.prepare('SELECT 1 FROM cart_items WHERE studentId=?').get(id),409,'Keranjang masih kosong.')
    ensure(!slot || db.prepare('SELECT 1 FROM pickup_slots WHERE id=? AND available').get(slot),400,'Jam ambil tidak tersedia.')
    touch(db,id)
    db.prepare('UPDATE carts SET pickupSlotId=? WHERE studentId=?').run(slot || null,id)
  })
}
export function checkout(db, student, request) {
  return transaction(db,()=>{
    const previous=db.prepare('SELECT id FROM checkouts WHERE studentId=? AND revision=?').get(student.id,request.revision)
    if(previous) return db.prepare('SELECT id FROM orders WHERE checkoutId=? ORDER BY id').all(previous.id).map(o=>o.id)
    ensure(db.prepare("SELECT 1 FROM users WHERE id=? AND active AND role='student'").get(student.id),403,'Akun mahasiswa tidak aktif.')
    const cart=cartView(db,student.id)
    ensure(cart.items.length,409,'Keranjang masih kosong.')
    const slot=db.prepare('SELECT * FROM pickup_slots WHERE id=? AND available').get(request.slotId)
    ensure(slot && cart.pickupSlotId===slot.id,400,'Pilih waktu pengambilan yang tersedia.')
    ensure(cart.revision===request.revision && cart.quote===request.quote,409,'Keranjang, harga, atau stok berubah. Tinjau kembali sebelum memesan.')
    const groups=new Map()
    for(const line of cart.items) {
      const item=checkItem(db,line.menuId,line.quantity)
      const lines=groups.get(item.stallId) ?? []
      lines.push({...item,quantity:line.quantity,note:line.note})
      groups.set(item.stallId,lines)
    }
    const at=now(), checkoutId=randomUUID(), ids=[]
    db.prepare('INSERT INTO checkouts VALUES(?,?,?,?)').run(checkoutId,student.id,cart.revision,at)
    for(const [stall,items] of groups) {
      const id=randomUUID(), total=items.reduce((sum,m)=>sum+m.price*m.quantity,0)
      ensure(Number.isSafeInteger(total),400,'Total melampaui batas nilai.')
      db.prepare("INSERT INTO orders VALUES(?,?,?,?,?,?,?,?,?,'waiting',?,?,NULL)").run(id,checkoutId,student.id,stall,items[0].stallName,student.name,slot.id,slot.label,total,at,at)
      for(const m of items) {
        const updated=db.prepare('UPDATE menu_items SET stock=stock-?,version=version+1,updatedAt=? WHERE id=? AND stock>=?').run(m.quantity,at,m.id,m.quantity)
        ensure(updated.changes===1,409,'Stok berubah. Tinjau kembali.')
        db.prepare('INSERT INTO order_items VALUES(?,?,?,?,?,?,?,?)').run(id,m.id,m.name,m.price,m.quantity,m.note,stall,m.stallName)
      }
      db.prepare('INSERT INTO order_status_history VALUES(?,?,?,?)').run(id,'waiting',student.id,at)
      ids.push(id)
    }
    db.prepare('DELETE FROM carts WHERE studentId=?').run(student.id)
    return ids.sort()
  })
}
export function progress(db,actor,id,next) {
  transaction(db,()=>{
    const order=db.prepare('SELECT o.status FROM orders o JOIN stalls s ON s.id=o.stallId WHERE o.id=? AND s.sellerId=?').get(id,actor.id)
    ensure(order,404,'Pesanan stan Anda tidak ditemukan.')
    ensure(stages[stages.indexOf(order.status)+1]===next,409,'Status pesanan harus berurutan.')
    const at=now()
    db.prepare('UPDATE orders SET status=?,updatedAt=?,completedAt=? WHERE id=?').run(next,at,next==='completed'?at:null,id)
    db.prepare('INSERT INTO order_status_history VALUES(?,?,?,?)').run(id,next,actor.id,at)
    const label = {processing:'Diproses',ready:'Siap Diambil',completed:'Selesai'}[next]
    logActivity(db,actor.id,'Pesanan #'+id.slice(0,8)+' · '+label)
  })
}
