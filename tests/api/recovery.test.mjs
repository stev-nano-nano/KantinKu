import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync,mkdirSync,rmSync,realpathSync } from 'node:fs'
import { join,dirname,basename } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { openDatabase,backupDatabase,restoreDatabase,resetDatabase,seed,transaction } from '../../server/database.mjs'
import { client,login,register,prepare,stall,menu } from './helpers.mjs'
async function boot(file) {
  const processHandle=spawn(process.execPath,['server/start.mjs'],{env:{...process.env,KANTINKU_DB:file,PORT:'0'},windowsHide:true,stdio:['ignore','pipe','pipe']})
  const lines=createInterface({input:processHandle.stdout})
  const [line]=await Promise.race([once(lines,'line'),once(processHandle,'exit').then(()=>{throw new Error('Server berhenti sebelum siap')})])
  lines.close()
  return {base:line.match(/http:\/\/\S+/)[0],stop:async()=>{const exited=once(processHandle,'exit');processHandle.kill();await exited}}
}
test('RECOVERY · dua proses server, keranjang lintas sesi, transaksi, backup aktif, restore dan reset terisolasi',async t=>{
  mkdirSync('var/test-work',{recursive:true})
  const root=realpathSync('var/test-work'),dir=realpathSync(mkdtempSync(join(root,'kantinku-test-'))),file=join(dir,'test.sqlite'),copy=join(dir,'snapshot.sqlite')
  let running
  t.after(async()=>{if(running) await running.stop();if(dirname(dir)===root && basename(dir).startsWith('kantinku-test-')) rmSync(dir,{recursive:true,force:true})})
  running=await boot(file)
  let student=client(running.base),seller=client(running.base)
  await register(seller,'seller','seller@demo.test');await login(seller,'seller','seller@demo.test')
  await seller('/seller/stall','PUT',stall);const id=await seller('/seller/menu','POST',menu,201)
  await register(student,'student','student@demo.test');await login(student,'student','student@demo.test')
  const order=await student('/orders','POST',await prepare(student,id,2),201);await prepare(student,id)
  const maintenance=openDatabase(file)
  try {await backupDatabase(maintenance,copy)} finally {maintenance.close()}
  await running.stop();running=null
  running=await boot(file);student=client(running.base);seller=client(running.base)
  await login(student,'student','student@demo.test');await login(seller,'seller','seller@demo.test')
  assert.equal((await student('/cart')).items[0].quantity,1)
  assert.equal((await student('/orders/'+order[0])).total,30000)
  assert.equal((await seller('/menu/'+id)).stock,2)
  await running.stop();running=null
  const db=openDatabase(file)
  try {
    transaction(db,()=>seed(db));transaction(db,()=>seed(db))
    assert.equal(db.prepare('SELECT count(*) AS n FROM users').get().n,10)
    await resetDatabase(db,file);assert.equal(db.prepare('SELECT count(*) AS n FROM orders').get().n,0)
    await restoreDatabase(db,file,copy)
    assert.equal(db.prepare('SELECT total FROM orders WHERE id=?').get(order[0]).total,30000)
    assert.equal(db.prepare('SELECT stock FROM menu_items WHERE id=?').get(id).stock,2)
    assert.equal(db.prepare('SELECT count(*) AS n FROM sessions').get().n,0)
    assert.equal(db.prepare('PRAGMA foreign_key_check').get(),undefined)
  } finally {db.close()}
})
