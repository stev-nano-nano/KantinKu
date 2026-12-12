import { test as base, expect } from '@playwright/test'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { createApplication } from '../../server/app.mjs'
export const test=base.extend({
  baseURL:async ({browserName},use)=>{
    if(!browserName) throw new Error('Browser diperlukan.')
    const service=createApplication({file:':memory:',staticFiles:true})
    const server=service.app.listen(0,'127.0.0.1')
    await once(server,'listening')
    try { await use('http://127.0.0.1:'+server.address().port) }
    finally {server.closeAllConnections();await new Promise(resolve=>server.close(resolve));service.close()}
  }
})
export {expect}
export const password='KantinDemo2026'
export async function loginForm(page,email,role,pw=password) {
  if(role!=='admin') await page.getByLabel('Jenis akun').selectOption(role)
  await page.getByLabel('Email',{exact:true}).fill(email)
  await page.getByLabel('Kata sandi',{exact:true}).fill(pw)
  await page.getByRole('button',{name:'Masuk',exact:true}).click()
}
export async function register(page,name,email,role) {
  await page.goto('/register')
  await page.getByLabel('Jenis akun').selectOption(role)
  await page.getByLabel('Nama pengguna',{exact:true}).fill(name)
  await page.getByLabel('Email',{exact:true}).fill(email)
  await page.getByLabel('Kata sandi',{exact:true}).fill(password)
  await page.getByLabel('Konfirmasi kata sandi',{exact:true}).fill(password)
  await page.getByRole('button',{name:'Buat akun'}).click()
  await expect(page).toHaveURL(/\/login\?/)
  await expect(page.getByLabel('Jenis akun')).toHaveValue(role)
  await loginForm(page,email,role)
}
export async function shot(page,name,info) {
  const dir='docs/evidence/screenshots/polish'
  mkdirSync(dir,{recursive:true})
  const dismiss=page.getByRole('button',{name:'Tutup pemberitahuan'})
  if(await dismiss.isVisible()) await dismiss.click()
  await page.screenshot({path:dir+'/'+name+'-'+info.project.name+(process.env.PLAYWRIGHT_CHANNEL === 'msedge' ? '-edge' : '')+'.png',animations:'disabled'})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
}
