import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { ensure,now,nameField,imageField } from './security.mjs'
import { transaction,logActivity } from './database.mjs'

export const stallInput=z.strictObject({name:nameField,description:z.string().trim().min(1).max(500),location:nameField,
  hours:nameField,imagePath:imageField,active:z.boolean(),open:z.boolean()})
export const menuInput=z.strictObject({name:nameField,description:z.string().trim().min(1).max(500),category:nameField,
  price:z.number().int().min(0).max(100000000),stock:z.number().int().min(0).max(1000000),imagePath:imageField,active:z.boolean()})
export function saveStall(db,actor,v) {
  return transaction(db,()=>{
    const own=db.prepare('SELECT id FROM stalls WHERE sellerId=?').get(actor.id)
    const id=own?.id ?? randomUUID(), at=now()
    db.prepare(`INSERT INTO stalls VALUES(?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(sellerId) DO UPDATE SET name=excluded.name,description=excluded.description,location=excluded.location,
      hours=excluded.hours,imagePath=excluded.imagePath,active=excluded.active,open=excluded.open,updatedAt=excluded.updatedAt`)
      .run(id,actor.id,v.name,v.description,v.location,v.hours,v.imagePath,+v.active,+v.open,at,at)
    logActivity(db,actor.id,'Profil stan '+v.name+' disimpan')
    return id
  })
}
export function ownedMenu(db,actor,id) {
  const item=db.prepare('SELECT m.* FROM menu_items m JOIN stalls s ON s.id=m.stallId WHERE m.id=? AND s.sellerId=?').get(id,actor.id)
  ensure(item,404,'Menu milik stan Anda tidak ditemukan.')
  return item
}
export function saveMenu(db,actor,id,input) {
  return transaction(db,()=>{
    const stall=db.prepare('SELECT id FROM stalls WHERE sellerId=?').get(actor.id)
    ensure(stall,409,'Lengkapi profil stan sebelum mempublikasikan menu.')
    const categoryQuery = db.prepare('SELECT name FROM categories WHERE name=?')
    let category = categoryQuery.get(input.category)
    // Forms opened before the UAT seed may still submit one of the previous labels.
    if (!category && input.category === 'Makanan') category = categoryQuery.get('Makanan Berat')
    if (!category && input.category === 'Camilan') category = categoryQuery.get('Makanan Ringan')
    ensure(category,400,'Kategori tidak tersedia.')
    const at=now(), values=[input.name,input.description,category.name,input.price,input.stock,input.imagePath,+input.active]
    if(id) {
      ensure(ownedMenu(db,actor,id).version===input.version,409,'Data menu berubah. Buka kembali formulir.')
      db.prepare('UPDATE menu_items SET name=?,description=?,category=?,price=?,stock=?,imagePath=?,active=?,version=version+1,updatedAt=? WHERE id=?').run(...values,at,id)
    } else {
      id=randomUUID()
      db.prepare('INSERT INTO menu_items VALUES(?,?,?,?,?,?,?,?,?,1,?,?)').run(id,stall.id,...values,at,at)
    }
    logActivity(db,actor.id,'Menu '+input.name+' disimpan')
    return id
  })
}
export function stock(db,actor,id,input) {
  transaction(db,()=>{
    const m=ownedMenu(db,actor,id)
    ensure(m.version===input.version,409,'Stok berubah. Tinjau jumlah terbaru.')
    db.prepare('UPDATE menu_items SET stock=?,version=version+1,updatedAt=? WHERE id=?').run(input.stock,now(),id)
    logActivity(db,actor.id,'Stok '+m.name+' menjadi '+input.stock)
  })
}
