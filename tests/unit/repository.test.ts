import { describe, expect, it, vi } from 'vitest'
import { createRepository, storeKey } from '../../src/data/repository'
import { createSeed } from '../../src/data/seed'
import type { Store } from '../../src/domain/store'

function fixture() {
  const entries = new Map<string, string>()
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => { entries.set(key, value) })
  }
  return { entries, storage, repo: createRepository(() => storage) }
}

describe('repository local KantinKu', () => {
  it('membuat seed sekali pada kunci khusus dan membacanya kembali', () => {
    const { repo, storage, entries } = fixture()
    expect(repo.load()).toEqual(createSeed())
    expect(repo.load()).toEqual(createSeed())
    expect(storage.setItem).toHaveBeenCalledTimes(1)
    expect([...entries.keys()]).toEqual([storeKey])
  })

  it('menggunakan data terbaru dari penyimpanan pada setiap perubahan', () => {
    const { repo, storage } = fixture()
    const otherTab = createRepository(() => storage)
    repo.update(store => ({ ...store, slots: [] }))
    otherTab.update(store => ({ ...store, menu: [] }))
    expect(repo.load()).toMatchObject({ slots: [], menu: [] })
  })

  it.each([
    ['JSON rusak', '{'],
    ['versi asing', '{"schemaVersion":2}'],
    ['properti hilang', '{"schemaVersion":1}'],
    ['harga negatif', JSON.stringify({ ...createSeed(), menu: [{ ...createSeed().menu[0], price: -1 }] })],
    ['keranjang rusak', JSON.stringify({ ...createSeed(), carts: [{ studentId: 'm', items: [{ menuId: 'a', quantity: 0 }] }] })]
  ])('mempertahankan isi lama saat %s', (_, raw) => {
    const { repo, entries, storage } = fixture()
    entries.set(storeKey, raw)
    expect(() => repo.load()).toThrow()
    expect(() => repo.update(() => createSeed())).toThrow()
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(entries.get(storeKey)).toBe(raw)
  })

  it('menyimpan snapshot nama dan harga item pesanan', () => {
    const { repo } = fixture()
    const order: Store['orders'][number] = {
      id: 'contoh', studentId: 'mahasiswa-demo', sellerId: 'stan-03',
      items: [{ menuId: 'ayam-geprek', name: 'Nama saat dipesan', unitPrice: 17000, quantity: 2 }],
      total: 34000, pickupSlotId: 'istirahat-1', pickupLabel: '12.00 WIB',
      status: 'waiting', createdAt: '2026-12-10T05:00:00Z', updatedAt: '2026-12-10T05:00:00Z'
    }
    repo.update(store => ({ ...store, orders: [order] }))
    repo.update(store => ({ ...store, menu: [] }))
    expect(repo.load().orders).toEqual([order])
  })

  it('memberi tahu pelanggan lokal hanya setelah simpan berhasil', () => {
    const { repo, storage, entries } = fixture()
    repo.load()
    const before = entries.get(storeKey)
    const notify = vi.fn()
    const unsubscribe = repo.subscribe(notify)
    storage.setItem.mockImplementationOnce(() => { throw new Error('quota') })
    expect(() => repo.update(store => ({ ...store, menu: [] }))).toThrow(/gagal menyimpan/)
    expect(entries.get(storeKey)).toBe(before)
    expect(notify).not.toHaveBeenCalled()
    repo.update(store => ({ ...store, menu: [] }))
    expect(notify).toHaveBeenCalledTimes(1)
    unsubscribe()
    repo.reset()
    expect(notify).toHaveBeenCalledTimes(1)
  })

  it('mengisolasi reset pada kunci KantinKu', () => {
    const { repo, entries } = fixture()
    entries.set(storeKey, '{')
    entries.set('aplikasi-lain', 'tetap')
    repo.reset()
    expect(repo.load()).toEqual({ ...createSeed(), generation: expect.any(String) })
    expect(repo.load().generation).not.toBe('initial')
    expect(entries.get('aplikasi-lain')).toBe('tetap')
  })

  it('melaporkan kegagalan saat akses storage ditolak', () => {
    const repo = createRepository(() => { throw new Error('akses ditolak') })
    expect(() => repo.load()).toThrow(/tidak dapat diakses/)
    expect(() => repo.reset()).toThrow(/gagal menyimpan/)
  })
})
