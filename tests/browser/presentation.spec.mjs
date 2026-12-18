import { test, expect, loginForm, shot } from './fixture.mjs'
import { client, login, menu } from '../api/helpers.mjs'
import { demoStalls } from '../../server/demo-catalog.mjs'

async function checkLayout(page, path) {
  await page.goto(path)
  await expect(page).toHaveURL(url => url.pathname === path)
  await expect(page.locator('main h1')).toBeVisible()
  await expect(page).toHaveTitle('KantinKu — Pre-Order Kantin Kampus')
  for (const photo of await page.locator('main img').all()) {
    await photo.scrollIntoViewIfNeeded()
    await expect.poll(() => photo.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(true)
}

test('Katalog UAT · foto, pencarian, filter kategori dan detail enam stan', async ({ page }) => {
  const cards = page.locator('.food-card')
  await page.goto('/menu')
  await expect(cards).toHaveCount(60)
  const photos = await cards.locator('img').evaluateAll(images => Promise.all(images.map(async image => {
    image.loading = 'eager'
    await image.decode()
    return image.currentSrc
  })))
  expect(new Set(photos).size).toBe(60)
  const category = page.getByLabel('Kategori', { exact: true })
  for (const label of ['Makanan Berat', 'Makanan Ringan', 'Minuman', 'Sarapan', 'Paket Hemat']) {
    await category.selectOption(label)
    await expect(cards.first()).toBeVisible()
    for (const text of await cards.locator('small').allTextContents()) expect(text.startsWith(label + ' ·')).toBe(true)
  }
  await page.getByRole('searchbox').fill('katsu')
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('Paket Chicken Katsu')
  await page.goto('/stan')
  await expect(cards).toHaveCount(6)
  for (const stall of demoStalls) {
    const card = cards.filter({ has: page.getByRole('heading', { name: stall.name, exact: true }) })
    await expect(card.locator('img')).toHaveAttribute('src', new RegExp('/' + stall.id + '-'))
    await card.getByRole('link', { name: 'Lihat stan' }).click()
    await expect(page.locator('main h1')).toHaveText(stall.name)
    await expect(cards).toHaveCount(10)
    await expect(page.locator('main')).toContainText(stall.hours)
    await page.goBack()
  }
})

test('Etalase · menu unggulan mengikuti stok, foto cadangan, dan stan tutup', async ({ page, baseURL }) => {
  const foodSeller = client(baseURL)
  await login(foodSeller, 'seller')
  const name = 'Mi kuah spesial hari ini'
  const id = await foodSeller('/seller/menu', 'POST', { ...menu, name, imagePath: 'mie' }, 201)
  await page.route('**/assets/mie-ayam-*.jpg', route => route.fulfill({status: 404}))
  await page.goto('/')
  const hero = page.locator('.featured')
  await expect(hero.locator('figcaption')).toHaveText(name)
  await expect(hero.getByRole('img', { name })).toHaveAttribute('src', /nasi-ayam-geprek/)
  await expect.poll(() => hero.locator('img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  const row = await foodSeller('/menu/' + id)
  await foodSeller('/seller/menu/' + id + '/stock', 'PATCH', { stock: 0, version: row.version })
  await expect(hero.locator('figcaption')).not.toHaveText(name, { timeout: 10000 })
  for (const { seller: owner } of demoStalls) {
    const seller = client(baseURL)
    await login(seller, 'seller', owner.email)
    const [stall] = await seller('/stalls')
    const { name, location, description, hours, imagePath, active } = stall
    await seller('/seller/stall', 'PUT', { name, location, description, hours, imagePath, active, open: false })
  }
  await expect(hero.locator('figcaption')).toHaveCount(0, { timeout: 10000 })
  await expect(hero.getByRole('img')).toHaveAttribute('alt', 'Hidangan kantin kampus')
  await expect(page.getByRole('link', {name: 'Pesan menu'})).toHaveCount(0)
})

test('Tampilan publik · footer, favicon, tautan lama, katalog dan navigasi keyboard', async ({ page }, info) => {
  for (const path of ['/', '/stan', '/stan/dapur-sejahtera', '/login', '/register', '/admin/login', '/menu']) {
    await checkLayout(page, path)
    await expect(page.locator('footer')).not.toContainText(/arsip|ekspor|database|migrasi|pratinjau/i)
  }
  const iconPath = await page.locator('link[rel="icon"]').getAttribute('href')
  const icon = await page.request.get(iconPath)
  expect(icon.headers()['content-type']).toContain('image/png')
  const brandImages = page.getByRole('link', { name: 'KantinKu, beranda' }).getByRole('img', { name: 'KantinKu' })
  await expect(brandImages).toHaveCount(2)
  for (const image of await brandImages.all()) {
    await expect(image).toHaveAttribute('src', iconPath)
    await expect(image).toHaveJSProperty('naturalWidth', 73)
  }
  await expect(page.locator('footer')).toContainText('© ' + new Date().getFullYear() + ' KantinKu.')
  const footer = page.getByRole('contentinfo')
  for (const [label, path] of [['Masuk','/login'], ['Daftar','/register'], ['Beranda','/'], ['Menu Kantin','/menu']]) {
    await footer.getByRole('link', { name: label, exact: true }).click()
    await expect(page).toHaveURL(url => url.pathname === path)
  }
  const how = footer.getByRole('link', { name: 'Cara Kerja' })
  await how.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#cara-kerja')).toBeFocused()
  await expect(page.locator('#cara-kerja')).toBeInViewport()
  await footer.scrollIntoViewIfNeeded()
  await shot(page, 'footer', info)
  await page.goto('/pratinjau/mahasiswa')
  await expect(page).toHaveURL(url => url.pathname === '/menu')
  await page.getByRole('searchbox').fill('tawar')
  await expect(page.locator('.food-card')).toContainText('Habis')
  await expect(page.getByRole('link', { name: 'Pesan menu' })).toHaveCount(0)
  await page.goto('/pratinjau/penjual')
  await expect(page).toHaveURL(url => url.pathname.startsWith('/stan/'))
  await page.goto('/login')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page.locator('.form-error')).toContainText('alamat email')
})

test('Tampilan privat · semua rute utama, foto, sesi dan pembatasan pemeliharaan', async ({ page }, info) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const tours = [
    ['student', 'mahasiswa', ['', '/stalls', '/stalls/dapur-sejahtera', '/menu', '/menu/ayam-geprek', '/cart', '/orders', '/history', '/profile']],
    ['seller', 'penjual', ['', '/stall', '/menu', '/stock', '/orders']],
    ['admin', 'admin', ['', '/students', '/sellers', '/stalls', '/menu', '/orders', '/pemeliharaan']]
  ]
  for (const [role, email, paths] of tours) {
    await page.goto(role === 'admin' ? '/admin/login' : '/login')
    await loginForm(page, email + '@kantinku.test', role)
    await expect(page).toHaveURL(url => url.pathname === '/' + role)
    for (const path of paths) await checkLayout(page, '/' + role + path)
    if (role !== 'admin') {
      await page.goto('/admin/pemeliharaan')
      await expect(page).toHaveURL(url => url.pathname === '/' + role)
      await expect(page.getByRole('button', {name:'Unduh salinan lokal'})).toHaveCount(0)
    }
    if (role === 'seller') {
      await page.goto('/seller/stall')
      await page.getByLabel('Unggah foto stan').setInputFiles('src/assets/es-teh.jpg')
      await expect(page.getByRole('combobox',{name:'Foto stan',exact:true})).toHaveValue(/^data:image\/jpeg/)
      await page.getByRole('button',{name:'Simpan profil stan'}).click()
      await expect(page.getByRole('status')).toContainText('Profil stan tersimpan')
      await page.goto('/seller/menu')
      await page.getByRole('button',{name:'Ubah',exact:true}).first().click()
      const dialog = page.getByRole('dialog')
      await dialog.getByLabel('Atau unggah foto',{exact:false}).setInputFiles({name:'file.txt',mimeType:'text/plain',buffer:Buffer.from('uji')})
      await expect(dialog.getByRole('alert')).toContainText('350 KB')
      await dialog.getByLabel('Atau unggah foto',{exact:false}).setInputFiles('src/assets/mie-ayam.jpg')
      await expect(dialog.getByRole('combobox',{name:'Gambar menu',exact:true})).toHaveValue('unggahan')
      await dialog.getByRole('button',{name:'Simpan menu'}).click()
      await expect(dialog).toHaveCount(0)
      await shot(page, 'menu-penjual', info)
    }
    await page.getByRole('button', { name:'Keluar', exact:true }).click()
    await expect(page).toHaveURL(url => url.pathname.endsWith('/login'))
  }
  expect(errors).toEqual([])
})
