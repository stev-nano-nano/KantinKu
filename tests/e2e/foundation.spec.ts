import { expect, test, type Page } from '@playwright/test'
import { storeKey } from '../../src/data/repository'
import type { Store } from '../../src/domain/store'

async function checkWidth(page: Page) {
  expect(await page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth
  )).toBe(true)
}

test('beranda, kedua pratinjau, deep link, dan 404', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pesan makanan kantin lebih mudah.')
  await expect(page.locator('figure img')).toHaveJSProperty('complete', true)
  expect(await page.locator('figure img').evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await checkWidth(page)
  await page.screenshot({ path: info.outputPath('beranda.png'), fullPage: true })

  await page.getByRole('link', { name: 'Lihat menu contoh' }).click()
  await expect(page.getByRole('heading', { name: 'Menu kantin', exact: true })).toBeVisible()
  await expect(page.getByText(/Rp\s*18\.000/)).toBeVisible()
  await page.reload()
  await expect(page.getByText('15 porsi')).toBeVisible()
  await checkWidth(page)
  await page.screenshot({ path: info.outputPath('mahasiswa.png'), fullPage: true })

  await page.getByRole('navigation').getByRole('link', { name: 'Penjual' }).click()
  await expect(page.getByRole('heading', { name: 'Stok stan contoh' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Kantin Sejahtera' })).toBeVisible()
  await checkWidth(page)
  await page.screenshot({ path: info.outputPath('penjual.png'), fullPage: true })

  await page.goto('/alamat-tidak-dikenal')
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible()
  await page.getByRole('link', { name: 'Kembali ke beranda' }).click()
  await expect(page).toHaveURL('/')
  expect(errors).toEqual([])
})

test('data rusak hanya diganti setelah konfirmasi reset', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(key => localStorage.setItem(key, '{'), storeKey)
  await page.goto('/pratinjau/mahasiswa')
  await expect(page.getByRole('alert')).toContainText('tidak dapat dibaca')
  page.once('dialog', dialog => dialog.dismiss())
  await page.getByRole('button', { name: 'Pulihkan data contoh' }).click()
  expect(await page.evaluate(key => localStorage.getItem(key), storeKey)).toBe('{')
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Pulihkan data contoh' }).click()
  await expect(page.getByRole('heading', { name: 'Nasi Ayam Geprek' })).toBeVisible()
})

test('pratinjau mengikuti perubahan storage dari tab pada origin yang sama', async ({ page, context }) => {
  await page.goto('/pratinjau/mahasiswa')
  await expect(page.getByText('15 porsi')).toBeVisible()
  const other = await context.newPage()
  await other.goto('/')
  await other.evaluate(key => {
    const store: Store = JSON.parse(localStorage.getItem(key)!)
    const item = store.menu.find(row => row.id === 'ayam-geprek')!
    item.stock = 0
    localStorage.setItem(key, JSON.stringify(store))
  }, storeKey)
  await expect(page.getByText('Habis', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Habis', { exact: true })).toBeVisible()
})

test('gagal menyimpan seed menampilkan pesan dan dapat dicoba lagi', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'kantinku:store:v1') {
        Storage.prototype.setItem = original
        throw new DOMException('Kuota penuh', 'QuotaExceededError')
      }
      original.call(this, key, value)
    }
  })
  await page.goto('/pratinjau/mahasiswa')
  await expect(page.getByRole('alert')).toContainText('gagal menyimpan')
  await expect(page.getByRole('button', { name: 'Pulihkan data contoh' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Coba lagi' }).click()
  await expect(page.getByRole('heading', { name: 'Nasi Ayam Geprek' })).toBeVisible()
})
