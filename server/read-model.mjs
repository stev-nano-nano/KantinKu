import { digest } from './security.mjs'

export function account(row) {
  return row ? { id:row.id, name:row.name, email:row.email, role:row.role, active:!!row.active } : null
}
export const menuQuery = `SELECT m.*, s.sellerId,s.name AS stallName,
  (u.active AND s.active AND s.open AND m.active AND m.stock>0) AS orderable,
  COALESCE((SELECT SUM(oi.quantity) FROM order_items oi JOIN orders o ON o.id=oi.orderId WHERE oi.menuId=m.id AND o.status='completed'),0) AS sold
  FROM menu_items m JOIN stalls s ON s.id=m.stallId JOIN users u ON u.id=s.sellerId`
export function catalog(db, actor) {
  const role = actor?.role ?? '', id=actor?.id ?? ''
  const stalls = db.prepare(`SELECT s.*,u.active AS ownerActive,
    (SELECT COUNT(*) FROM menu_items m WHERE m.stallId=s.id AND m.active AND m.stock>0) AS availableCount,
    (SELECT COUNT(*) FROM orders o WHERE o.stallId=s.id AND o.status='completed') AS completed
    FROM stalls s JOIN users u ON u.id=s.sellerId
    WHERE ((s.active AND u.active) AND ? <> 'seller') OR ?='admin' OR s.sellerId=? ORDER BY s.name,s.id`).all(role,role,id)
    .map(s=>({...s,active:!!s.active,open:!!s.open,ownerActive:!!s.ownerActive}))
  const menu = db.prepare(menuQuery+` WHERE ((u.active AND s.active AND m.active) AND ? <> 'seller') OR ?='admin' OR s.sellerId=?
    OR EXISTS(SELECT 1 FROM cart_items ci WHERE ci.studentId=? AND ci.menuId=m.id) ORDER BY m.createdAt DESC,m.id`).all(role,role,id,id)
    .map(m=>({...m,active:!!m.active,orderable:!!m.orderable}))
  return {stalls,menu}
}
export function recommendations(stalls, menu, day = Math.floor(Date.now() / 86400000)) {
  const newest=(a,b)=>b.createdAt.localeCompare(a.createdAt)||a.id.localeCompare(b.id)
  const eligible=stalls.filter(s=>s.active && s.ownerActive && s.open && s.availableCount>0)
  const recent=[...eligible].sort(newest)
  const popular=eligible.filter(s=>s.completed>0).sort((a,b)=>b.completed-a.completed || newest(a,b))
  const newcomers = recent.filter(s => !s.completed)
  const featured = newcomers.length ? newcomers[day % newcomers.length].id : undefined
  const picks=[...new Set([popular[0]?.id,recent[0]?.id,featured,...popular.map(s=>s.id),...recent.map(s=>s.id)].filter(Boolean))].slice(0,3)
  const foods=menu.filter(m=>m.orderable && m.stock>0)
  const latest=[...foods].sort(newest).slice(0,4).map(m=>m.id)
  const best=foods.filter(m=>m.sold>0).sort((a,b)=>b.sold-a.sold || newest(a,b)).slice(0,4).map(m=>m.id)
  return {stallPicks:picks,stallPopular:popular.slice(0,4).map(s=>s.id),stallNew:recent.filter(s=>!s.completed).slice(0,4).map(s=>s.id),
    menuPopular:best,menuNew:latest,menuPicks:[...new Set([...best,...latest])].slice(0,3)}
}
export function cartView(db, id) {
  const cart=db.prepare('SELECT * FROM carts WHERE studentId=?').get(id)
  const rows=db.prepare(`SELECT ci.menuId,ci.quantity,ci.note,m.price,m.stock,m.version,m.stallId,
    (u.active AND s.active AND s.open AND m.active AND m.stock>0) AS orderable
    FROM cart_items ci JOIN menu_items m ON m.id=ci.menuId JOIN stalls s ON s.id=m.stallId JOIN users u ON u.id=s.sellerId
    WHERE ci.studentId=? ORDER BY ci.menuId`).all(id)
  return {studentId:id,revision:cart?.revision ?? '',pickupSlotId:cart?.pickupSlotId ?? '',
    quote:digest(JSON.stringify(rows)),items:rows.map(({menuId,quantity,note})=>({menuId,quantity,note}))}
}
export function visibleOrders(db, actor) {
  if (!actor) return []
  const condition=actor.role==='admin' ? '1=1' : actor.role==='seller' ? 's.sellerId=?' : 'o.studentId=?'
  const args=actor.role==='admin' ? [] : [actor.id]
  const from=' FROM orders o JOIN stalls s ON s.id=o.stallId '
  const rows=db.prepare('SELECT o.*,s.sellerId'+from+' WHERE '+condition+' ORDER BY o.createdAt DESC,o.id').all(...args)
  const map=new Map(rows.map(o=>[o.id,{...o,items:[],history:[]}]))
  const items=db.prepare('SELECT i.*'+from+'JOIN order_items i ON i.orderId=o.id WHERE '+condition+' ORDER BY i.rowid').all(...args)
  const history=db.prepare('SELECT h.*,u.name AS actorName'+from+'JOIN order_status_history h ON h.orderId=o.id JOIN users u ON u.id=h.actorId WHERE '+condition+' ORDER BY h.rowid').all(...args)
  for(const item of items) map.get(item.orderId).items.push(item)
  for(const event of history) map.get(event.orderId).history.push(event)
  return [...map.values()]
}
export function view(db, actor) {
  const {stalls,menu}=catalog(db,actor)
  return {user:account(actor),stalls,menu,recommendations:recommendations(stalls,menu),orders:visibleOrders(db,actor),
    users:actor?.role==='admin' ? db.prepare('SELECT id,name,role,email,active FROM users ORDER BY name').all().map(account) : actor ? [account(actor)] : [],
    categories:db.prepare('SELECT name FROM categories ORDER BY name').all().map(c=>c.name),
    slots:db.prepare('SELECT * FROM pickup_slots ORDER BY label').all().map(s=>({...s,available:!!s.available})),
    cart:actor?.role==='student' ? cartView(db,actor.id) : null,
    activity:actor?.role==='admin' ? db.prepare('SELECT actorId,message,at FROM audit_logs ORDER BY id DESC LIMIT 100').all() : []}
}
