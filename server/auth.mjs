import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { account } from './read-model.mjs'
import { ensure, now, guard, parse, passwordField, emailField, nameField, digest, hashPassword, matches, issueSession, rawSession, cookieName, cookieOptions } from './security.mjs'
import { transaction,logActivity } from './database.mjs'

function reserveAttempt(db,key,limit) {
  const t=Date.now(), until=t+10*60*1000
  db.prepare('DELETE FROM login_limits WHERE untilTime<=?').run(t)
  const entry=db.prepare('SELECT attempts FROM login_limits WHERE key=?').get(key)
  ensure(!entry || entry.attempts<limit,429,'Terlalu banyak percobaan. Coba lagi dalam 10 menit.')
  db.prepare('INSERT INTO login_limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1').run(key,until)
}
export function authentication(api,db) {
  let hashingRequests=0
  const authWork=handler=>async(req,res)=>{
    if (!req.app.locals.publicOrigin) return handler(req,res)
    ensure(hashingRequests<2,429,'Layanan akun sedang sibuk. Silakan coba lagi sebentar.')
    hashingRequests++
    // The handler can keep hashing even after a client disconnects.
    try { return await handler(req,res) }
    finally { hashingRequests-- }
  }
  api.get('/auth/session',(req,res)=>res.json({data:account(req.actor)}))
  api.post('/auth/register',authWork(async(req,res)=>{
    const v=parse(z.strictObject({name:nameField,email:emailField,password:passwordField,confirm:z.string().max(128),role:z.enum(['student','seller'])}),req.body)
    ensure(v.password===v.confirm,400,'Konfirmasi kata sandi tidak cocok.')
    if (req.app.locals.publicOrigin) reserveAttempt(db,digest('register:'+req.ip),20)
    const hash=await hashPassword(v.password)
    transaction(db,()=>{
      ensure(!db.prepare('SELECT id FROM users WHERE email=?').get(v.email),409,'Email sudah terdaftar.')
      const at=now(), id=randomUUID()
      db.prepare('INSERT INTO users VALUES(?,?,?,?,?,1,?,?)').run(id,v.role,v.name,v.email,hash,at,at)
      logActivity(db,id,'Registrasi '+v.name)
    })
    res.status(201).json({data:true})
  }))
  api.post('/auth/login',authWork(async(req,res)=>{
    const v=parse(z.strictObject({email:emailField,password:z.string().min(1).max(128),role:z.enum(['student','seller','admin'])}),req.body)
    const key=digest('account:'+v.email)
    reserveAttempt(db,digest('ip:'+req.ip),60); reserveAttempt(db,key,12)
    const row=db.prepare('SELECT * FROM users WHERE email=?').get(v.email)
    // Keep the password verification workload similar for unknown addresses.
    const fallback=db.prepare("SELECT passwordHash FROM users WHERE role='admin' LIMIT 1").get()
    const valid=await matches(v.password,row?.passwordHash ?? fallback.passwordHash)
    ensure(row && valid,401,'Email atau kata sandi salah.')
    const current=db.prepare('SELECT * FROM users WHERE id=?').get(row.id)
    ensure(current?.active && current.passwordHash===row.passwordHash,403,'Akun tidak aktif atau kredensial berubah.')
    ensure(current.role===v.role,403,'Jenis akun tidak sesuai dengan pilihan login.')
    issueSession(db,req,res,current.id)
    db.prepare('DELETE FROM login_limits WHERE key=?').run(key)
    res.json({data:account(current)})
  }))
  api.post('/auth/logout',(req,res)=>{
    if(rawSession(req)) db.prepare('DELETE FROM sessions WHERE digest=?').run(digest(rawSession(req)))
    res.clearCookie(cookieName,cookieOptions(req)).json({data:true})
  })
  api.patch('/users/me',guard(),(req,res)=>{
    const {name}=parse(z.strictObject({name:nameField}),req.body)
    db.prepare('UPDATE users SET name=?,updatedAt=? WHERE id=?').run(name,now(),req.actor.id)
    res.json({data:true})
  })
  api.put('/users/me/password',guard(),authWork(async(req,res)=>{
    const v=parse(z.strictObject({oldPassword:z.string().min(1).max(128),password:passwordField,confirm:passwordField}),req.body)
    ensure(v.password===v.confirm,400,'Konfirmasi kata sandi tidak cocok.')
    if (req.app.locals.publicOrigin && req.actor.role==='admin') {
      ensure(v.password.length >= 16 && !v.password.includes('KantinDemo2026'),400,'Gunakan kata sandi administrator unik sepanjang 16–128 karakter.')
    }
    const row=db.prepare('SELECT passwordHash FROM users WHERE id=?').get(req.actor.id)
    ensure(await matches(v.oldPassword,row.passwordHash),400,'Kata sandi lama salah.')
    const hash=await hashPassword(v.password)
    transaction(db,()=>{
      const valid=db.prepare('SELECT userId FROM sessions WHERE digest=? AND expiresAt>?').get(digest(rawSession(req)),Date.now())
      ensure(valid?.userId===req.actor.id,401,'Sesi berakhir.')
      const result=db.prepare('UPDATE users SET passwordHash=?,updatedAt=? WHERE id=? AND active AND passwordHash=?').run(hash,now(),req.actor.id,row.passwordHash)
      ensure(result.changes,409,'Data akun berubah.')
      db.prepare('DELETE FROM sessions WHERE userId=?').run(req.actor.id)
      issueSession(db,req,res,req.actor.id)
    })
    res.json({data:true})
  }))
}
