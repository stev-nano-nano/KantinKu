import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApplication } from '../../server/app.mjs'
export const password='KantinDemo2026'
export const menu={name:'Soto kampus',description:'Soto ayam',category:'Makanan',price:15000,stock:4,imagePath:'mie',active:true}
export const stall={name:'Warung Soto',description:'Masakan kampus',location:'Stan 8',hours:'09–15 WIB',imagePath:'mie',open:true,active:true}
export async function serve(t,file=':memory:') {
  const service=createApplication({file}), server=service.app.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));service.close()})
  return {db:service.db,base:'http://127.0.0.1:'+server.address().port}
}
export function client(base) {
  let cookie=''
  return async(path,method='GET',body,expected=200,headers={})=>{
    const response=await fetch(base+'/api'+path,{method,headers:{'Content-Type':'application/json','X-KantinKu-Request':'1',Cookie:cookie,...headers},body:JSON.stringify(body)})
    if(response.headers.has('set-cookie')) cookie=response.headers.get('set-cookie').split(';')[0]
    const payload=await response.json()
    if (Array.isArray(expected)) {
      assert.ok(expected.includes(response.status),method+' '+path+' '+JSON.stringify(payload))
      return response.status
    }
    assert.equal(response.status,expected,method+' '+path+' '+JSON.stringify(payload))
    return expected>=400?payload.error:payload.data
  }
}
export async function login(call,role,email={student:'mahasiswa',seller:'penjual',admin:'admin'}[role]+'@kantinku.test') {
  return call('/auth/login','POST',{email,role,password})
}
export function register(call,role,email,name='Penguji Kampus') {
  return call('/auth/register','POST',{role,email,name,password,confirm:password},201)
}
export async function prepare(call,menuId,quantity=1) {
  await call('/cart/items','POST',{menuId,quantity,note:'Pisahkan sambal'})
  await call('/cart/slot','PUT',{slotId:'istirahat-1'})
  return orderBody(call)
}
export async function orderBody(call) {
  const {quote,revision,pickupSlotId:slotId}=await call('/cart')
  return {quote,revision,slotId}
}
