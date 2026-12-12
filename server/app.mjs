import express from 'express'
import { z } from 'zod'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { hosted, publicOrigin } from './config.mjs'
import { openDatabase,defaultFile,transaction,logActivity,resetDatabase } from './database.mjs'
import { Problem,ensure,parse,guard,currentUser,writeProtection,now,cookieName,cookieOptions } from './security.mjs'
import { authentication } from './auth.mjs'
import { account,catalog,recommendations,view,visibleOrders,cartView } from './read-model.mjs'
import { saveMenu,saveStall,stock,ownedMenu,menuInput,stallInput } from './catalog.mjs'
import { checkout,editCart,chooseSlot,progress } from './orders.mjs'

const dist=fileURLToPath(new URL('../dist/',import.meta.url))
const number=z.number().int().min(0).max(1000000)
const id=z.string().min(1).max(100)
const student=guard('student'), seller=guard('seller'), admin=guard('admin')
export function createApplication({file=process.env.KANTINKU_DB || defaultFile,staticFiles=false,production=hosted}={}) {
  const origin=production ? publicOrigin() : null
  const db=openDatabase(file,{production}), app=express(), api=express.Router()
  app.disable('x-powered-by')
  app.locals.publicOrigin=origin
  if (production) {
    app.set('trust proxy',1)
    app.use((req,res,next)=>{
      if (!req.secure) {
        if (req.method==='GET' || req.method==='HEAD') return res.redirect(308,origin+req.originalUrl)
        return res.status(403).json({error:'Permintaan memerlukan koneksi HTTPS.'})
      }
      res.set('Strict-Transport-Security','max-age=31536000')
      res.set('X-Content-Type-Options','nosniff')
      next()
    })
  }
  api.use((req,res,next)=>{res.set('Cache-Control','no-store');res.set('X-Content-Type-Options','nosniff');next()})
  api.use(writeProtection,express.json({limit:'520kb'}))
  api.use((req,res,next)=>{req.actor=currentUser(db,req); next()})
  authentication(api,db)
  const send=fn=>(req,res)=>res.json({data:fn(req)})
  api.get('/view',send(req=>view(db,req.actor)))
  api.get('/categories',send(()=>db.prepare('SELECT name FROM categories ORDER BY name').all()))
  api.get('/stalls',send(req=>catalog(db,req.actor).stalls))
  api.get('/stalls/:id',send(req=>{
    const c=catalog(db,req.actor), stall=c.stalls.find(s=>s.id===req.params.id)
    ensure(stall,404,'Stan tidak ditemukan.');return {...stall,menu:c.menu.filter(m=>m.stallId===stall.id)}
  }))
  api.get('/menu',send(req=>catalog(db,req.actor).menu))
  api.get('/menu/:id',send(req=>{const m=catalog(db,req.actor).menu.find(m=>m.id===req.params.id);ensure(m,404,'Menu tidak ditemukan.');return m}))
  api.get('/recommendations',send(()=>{const c=catalog(db,null);return recommendations(c.stalls,c.menu)}))
  api.get('/dashboard',guard(),send(req=>{
    const v=view(db,req.actor)
    const menu=req.actor.role==='seller'?v.menu.filter(m=>m.sellerId===req.actor.id):v.menu
    return {orders:v.orders.length,menus:menu.length,activeMenus:menu.filter(m=>m.active).length,
      lowStock:menu.filter(m=>m.active && m.stock>0 && m.stock<=5).length,emptyStock:menu.filter(m=>m.active && m.stock===0).length,
      completedRevenue:v.orders.filter(o=>o.status==='completed').reduce((sum,o)=>sum+o.total,0),
      distribution:Object.fromEntries(['waiting','processing','ready','completed'].map(k=>[k,v.orders.filter(o=>o.status===k).length])),
      ...(req.actor.role==='admin'?{students:v.users.filter(u=>u.role==='student').length,sellers:v.users.filter(u=>u.role==='seller').length,stalls:v.stalls.length}:{})}
  }))
  api.put('/seller/stall',seller,send(req=>saveStall(db,req.actor,parse(stallInput,req.body))))
  api.delete('/seller/stall',seller,send(req=>{
    ensure(db.prepare('UPDATE stalls SET active=0,open=0,updatedAt=? WHERE sellerId=?').run(now(),req.actor.id).changes,404,'Stan belum tersedia.')
    return true
  }))
  api.post('/seller/menu',seller,(req,res)=>res.status(201).json({data:saveMenu(db,req.actor,null,parse(menuInput,req.body))}))
  api.put('/seller/menu/:id',seller,send(req=>saveMenu(db,req.actor,req.params.id,parse(menuInput.extend({version:z.number().int().positive()}),req.body))))
  api.delete('/seller/menu/:id',seller,send(req=>transaction(db,()=>{
    const m=ownedMenu(db,req.actor,req.params.id)
    db.prepare('UPDATE menu_items SET active=0,version=version+1,updatedAt=? WHERE id=?').run(now(),m.id)
    logActivity(db,req.actor.id,'Menu '+m.name+' dinonaktifkan');return true
  })))
  api.patch('/seller/menu/:id/stock',seller,send(req=>{stock(db,req.actor,req.params.id,parse(z.strictObject({stock:number,version:z.number().int().positive()}),req.body));return true}))
  api.get('/cart',student,send(req=>cartView(db,req.actor.id)))
  api.post('/cart/items',student,send(req=>{
    const v=parse(z.strictObject({menuId:id,quantity:number.min(1),note:z.string().trim().max(300).default('')}),req.body)
    editCart(db,req.actor.id,v.menuId,v.quantity,v.note,'add');return true
  }))
  api.patch('/cart/items/:id',student,send(req=>{
    const v=parse(z.strictObject({quantity:number.min(1)}),req.body);editCart(db,req.actor.id,req.params.id,v.quantity,'','set');return true
  }))
  api.delete('/cart/items/:id',student,send(req=>{editCart(db,req.actor.id,req.params.id,0,'','remove');return true}))
  api.put('/cart/slot',student,send(req=>{chooseSlot(db,req.actor.id,parse(z.strictObject({slotId:z.string().max(100)}),req.body).slotId);return true}))
  api.post('/orders',student,(req,res)=>res.status(201).json({data:checkout(db,req.actor,parse(z.strictObject({slotId:id,revision:id,quote:z.string().length(64)}),req.body))}))
  api.get('/orders',guard(),send(req=>visibleOrders(db,req.actor)))
  api.get('/orders/:id',guard(),send(req=>{const o=visibleOrders(db,req.actor).find(o=>o.id===req.params.id);ensure(o,404,'Pesanan tidak ditemukan.');return o}))
  api.patch('/orders/:id/status',seller,send(req=>{
    const {status}=parse(z.strictObject({status:z.enum(['processing','ready','completed'])}),req.body)
    progress(db,req.actor,req.params.id,status);return true
  }))
  api.get('/admin/users',admin,send(()=>db.prepare('SELECT id,role,name,email,active FROM users ORDER BY name').all().map(account)))
  api.patch('/admin/users/:id',admin,send(req=>{
    const {active}=parse(z.strictObject({active:z.boolean()}),req.body)
    transaction(db,()=>{
      const target=db.prepare("SELECT name FROM users WHERE id=? AND role IN ('seller','student')").get(req.params.id)
      ensure(target,404,'Akun mahasiswa atau penjual tidak ditemukan.')
      db.prepare('UPDATE users SET active=?,updatedAt=? WHERE id=?').run(+active,now(),req.params.id)
      if(!active) db.prepare('DELETE FROM sessions WHERE userId=?').run(req.params.id)
      logActivity(db,req.actor.id,target.name+(active?' diaktifkan':' dinonaktifkan'))
    });return true
  }))
  api.post('/admin/reset',admin,async(req,res)=>{
    parse(z.strictObject({confirm:z.literal('RESET')}),req.body)
    await resetDatabase(db,file)
    res.clearCookie(cookieName,cookieOptions(req)).json({data:true})
  })
  api.use((req,res)=>res.status(404).json({error:'Layanan yang diminta tidak ditemukan.'}))
  api.use((err,req,res,next)=>{
    if(res.headersSent) return next(err)
    const status=err instanceof Problem ? err.status : err.type==='entity.too.large'?413:err.type==='entity.parse.failed'?400:500
    res.status(status).json({error:err instanceof Problem?err.message:status===500?'KantinKu belum dapat menyelesaikan permintaan Anda. Silakan coba lagi.':status===413?'Ukuran berkas terlalu besar. Pilih gambar yang lebih kecil.':'Periksa kembali isian Anda.'})
  })
  app.use('/api',api)
  if(staticFiles) {
    app.use('/assets',express.static(join(dist,'assets'),{immutable:true,maxAge:'1y'}))
    app.use(express.static(dist))
    app.get('/{*path}',(req,res)=>res.sendFile('index.html',{root:dist}))
  }
  return {app,db,close:()=>db.close()}
}
