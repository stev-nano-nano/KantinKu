import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createApplication } from '../../server/app.mjs'
import { listenAddress, publicOrigin } from '../../server/config.mjs'
import { openDatabase, backupDatabase, restoreDatabase, resetDatabase } from '../../server/database.mjs'
import { matches } from '../../server/security.mjs'
import { demoAccounts } from '../../server/demo-catalog.mjs'

test('HOSTING · IP, HOST, PORT dan origin HTTPS', () => {
  assert.deepEqual(listenAddress({}), {host:'127.0.0.1',port:4173})
  assert.deepEqual(listenAddress({HOST:'127.0.0.2',PORT:'8342'}), {host:'127.0.0.2',port:8342})
  assert.deepEqual(listenAddress({IP:'::1',HOST:'127.0.0.2',PORT:'8342'}), {host:'::1',port:8342})
  assert.throws(()=>listenAddress({PORT:'65536'}))
  assert.throws(()=>publicOrigin('http://kantinku.example'))
  assert.throws(()=>publicOrigin('https://kantinku.example/login'))
  assert.equal(publicOrigin('https://kantinku.example/'),'https://kantinku.example')
})

test('HOSTING · bootstrap privat, HTTPS via proxy, cookie, reset dan restore', async t => {
  const dir=mkdtempSync(join(tmpdir(),'kantinku-host-test-'))
  const file=join(dir,'demo.sqlite'), snapshot=join(dir,'snapshot.sqlite')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const origin='https://kantinku.example', password=randomBytes(24).toString('hex')
  const keys=['KANTINKU_ORIGIN', ...demoAccounts.map(({ key }) => 'KANTINKU_' + key + '_PASSWORD')]
  const saved=new Map(keys.map(key=>[key,process.env[key]]))
  t.after(()=>{for(const [key,value] of saved) {if(value===undefined) delete process.env[key];else process.env[key]=value}})
  for(const key of keys) delete process.env[key]
  process.env.KANTINKU_ORIGIN=origin
  assert.throws(()=>openDatabase(resolve('dist/test.sqlite'),{production:true}),/luar direktori/)
  assert.throws(()=>openDatabase(file,{production:true}),/inisialisasi/)
  assert.equal(existsSync(file),false)
  assert.throws(()=>openDatabase(file,{production:true,initialize:true}),/kata sandi/i)
  process.env.KANTINKU_ADMIN_PASSWORD=password
  openDatabase(file,{production:true,initialize:true}).close()
  delete process.env.KANTINKU_ADMIN_PASSWORD
  assert.throws(()=>openDatabase(file,{production:false}),/asal database/)
  const local=join(dir,'local.sqlite')
  openDatabase(local,{production:false}).close()
  assert.throws(()=>openDatabase(local,{production:true}),/asal database/)
  const service=createApplication({file,staticFiles:true,production:true})
  const {db}=service
  try {
    assert.equal(db.prepare('PRAGMA journal_mode').get().journal_mode,'delete')
    const credentials = db.prepare('SELECT id,passwordHash FROM users ORDER BY id')
    const originalCredentials = credentials.all()
    assert.equal(originalCredentials.length, 8)
    for (const user of originalCredentials) assert.equal(await matches('KantinDemo2026',user.passwordHash),false)
    await backupDatabase(db,snapshot)
    await assert.rejects(()=>restoreDatabase(db,file,local),/Asal backup/)
    await resetDatabase(db,file)
    assert.equal(await matches(password,db.prepare("SELECT passwordHash FROM users WHERE role='admin'").get().passwordHash),true)
    assert.deepEqual(credentials.all(), originalCredentials)
    await restoreDatabase(db,file,snapshot)
    const server=service.app.listen(0,'127.0.0.1')
    await once(server,'listening')
    try {
      const base='http://127.0.0.1:'+server.address().port
      const http=await fetch(base+'/login',{redirect:'manual'})
      assert.equal(http.status,308)
      assert.equal(http.headers.get('location'),origin+'/login')
      const headers={'X-Forwarded-Proto':'https',Origin:origin,'X-KantinKu-Request':'1','Content-Type':'application/json'}
      const login=extra=>fetch(base+'/api/auth/login',{method:'POST',headers:{...headers,...extra},body:JSON.stringify({role:'admin',email:'admin@kantinku.test',password})})
      assert.equal((await login({Origin:''})).status,403)
      assert.equal((await login({'X-Forwarded-Proto':'http'})).status,403)
      const session=await login({})
      assert.equal(session.status,200)
      const cookie=session.headers.get('set-cookie')
      for (const flag of ['Secure','HttpOnly','SameSite=Strict']) assert.ok(cookie.includes(flag))
      assert.ok(session.headers.get('strict-transport-security'))
      assert.equal(session.headers.get('cache-control'),'no-store')
      const view=await fetch(base+'/api/view',{headers:{...headers,Cookie:cookie.split(';')[0]}})
      assert.equal((await view.json()).data.user.role,'admin')
      const logout=await fetch(base+'/api/auth/logout',{method:'POST',headers:{...headers,Cookie:cookie.split(';')[0]}})
      assert.equal(logout.status,200)
      assert.ok(logout.headers.get('set-cookie').includes('Secure'))
    } finally { server.closeAllConnections(); await new Promise(done=>server.close(done)) }
  } finally {service.close()}
})
