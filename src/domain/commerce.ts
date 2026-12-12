import { recordActivity, requireRole } from './accounts'
import type { Cart, MenuItem, OrderStatus, Store } from './store'

export const stages: OrderStatus[] = ['waiting', 'processing', 'ready', 'completed']
export const statusNames: Record<OrderStatus, string> = {
  waiting: 'Menunggu', processing: 'Diproses', ready: 'Siap Diambil', completed: 'Selesai'
}
export const stockLabel = (stock: number) => stock === 0 ? 'Habis' : stock <= 5 ? 'Menipis' : 'Tersedia'
export function listed(store: Store, item: MenuItem) {
  return item.active && store.users.some(u => u.id === item.sellerId && u.role === 'seller' && u.active)
}
export function cartOf(store: Store, id: string): Cart {
  return store.carts.find(c => c.studentId === id) ?? { studentId: id, items: [] }
}
export function cartLines(store: Store, id: string) {
  return cartOf(store, id).items.map(line => ({ ...line, menu: store.menu.find(m => m.id === line.menuId) }))
}
export function quote(store: Store, id: string) {
  return JSON.stringify(cartLines(store, id).map(line => [line.menuId, line.quantity, line.note, line.menu?.price, line.menu?.stock, line.menu?.name, line.menu?.sellerId, line.menu && listed(store, line.menu)]))
}
function checkedItem(store: Store, menuId: string, quantity: number) {
  const item = store.menu.find(m => m.id === menuId)
  if (!item || !listed(store, item) || item.stock === 0) throw new Error('Menu ini sudah tidak tersedia.')
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > item.stock) throw new Error('Jumlah harus positif dan tidak boleh melebihi stok.')
  return item
}

export function addItem(store: Store, id: string, menuId: string, quantity: number, note: string) {
  requireRole(store, id, 'student')
  const item = checkedItem(store, menuId, quantity)
  const cart = cartOf(store, id)
  if (cart.items.some(line => store.menu.find(m => m.id === line.menuId)?.sellerId !== item.sellerId)) {
    throw new Error('Keranjang berisi menu stan lain. Selesaikan atau kosongkan keranjang terlebih dahulu.')
  }
  const line = cart.items.find(row => row.menuId === menuId)
  const combined = (line?.quantity ?? 0) + quantity
  checkedItem(store, menuId, combined)
  if (note.trim().length > 300) throw new Error('Catatan maksimal 300 karakter.')
  if (line) {
    line.quantity = combined
    if (note.trim()) line.note = note.trim()
  } else cart.items.push({ menuId, quantity, note: note.trim() })
  if (!store.carts.includes(cart)) store.carts.push(cart)
}
export function changeQuantity(store: Store, id: string, menuId: string, quantity: number) {
  requireRole(store, id, 'student')
  const cart = cartOf(store, id)
  const line = cart.items.find(row => row.menuId === menuId)
  if (!line) throw new Error('Item keranjang tidak ditemukan.')
  if (quantity === 0) cart.items = cart.items.filter(row => row !== line)
  else {
    checkedItem(store, menuId, quantity)
    line.quantity = quantity
  }
}

export function checkout(store: Store, id: string, slotId: string, reviewed: string) {
  requireRole(store, id, 'student')
  const cart = cartOf(store, id)
  if (!cart.items.length) throw new Error('Keranjang masih kosong.')
  const slot = store.slots.find(s => s.id === slotId && s.available)
  if (!slot) throw new Error('Pilih waktu pengambilan yang tersedia.')
  if (cart.pickupSlotId && slotId !== cart.pickupSlotId) throw new Error('Waktu pengambilan berubah. Tinjau kembali.')
  if (quote(store, id) !== reviewed) throw new Error('Isi keranjang, harga, atau stok berubah. Tinjau kembali sebelum memesan.')
  const items = cart.items.map(line => {
    const menu = checkedItem(store, line.menuId, line.quantity)
    return { ...line, name: menu.name, unitPrice: menu.price, sellerId: menu.sellerId }
  })
  const sellerId = items[0]!.sellerId
  if (items.some(item => item.sellerId !== sellerId) || new Set(items.map(i => i.menuId)).size !== items.length) {
    throw new Error('Isi keranjang tidak valid. Periksa kembali pilihan Anda.')
  }
  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  if (!Number.isSafeInteger(total)) throw new Error('Total pesanan melampaui batas nilai.')
  const orderId = crypto.randomUUID()
  const at = new Date().toISOString()
  store.orders.unshift({
    id: orderId, studentId: id, sellerId, items: items.map(item => ({
      menuId: item.menuId, name: item.name, quantity: item.quantity, unitPrice: item.unitPrice, note: item.note
    })), total, status: 'waiting', pickupSlotId: slot.id, pickupLabel: slot.label,
    createdAt: at, updatedAt: at, history: [{ status: 'waiting', at }]
  })
  for (const item of items) store.menu.find(m => m.id === item.menuId)!.stock -= item.quantity
  store.carts = store.carts.filter(c => c.studentId !== id)
  return orderId
}

export function advanceOrder(store: Store, id: string, orderId: string, next: OrderStatus) {
  requireRole(store, id, 'seller')
  const order = store.orders.find(o => o.id === orderId && o.sellerId === id)
  if (!order) throw new Error('Pesanan stan Anda tidak ditemukan.')
  if (stages[stages.indexOf(order.status) + 1] !== next) throw new Error('Tahap pesanan harus diproses berurutan.')
  const at = new Date().toISOString()
  order.history ??= [{ status: order.status, at: order.updatedAt }]
  order.history.push({ status: next, at })
  order.status = next
  order.updatedAt = at
  if (next === 'completed') order.completedAt = at
}

export type MenuDraft = Omit<MenuItem, 'id' | 'sellerId'>
export function ownMenu(store: Store, seller: string, id: string) {
  requireRole(store, seller, 'seller')
  const item = store.menu.find(m => m.id === id && m.sellerId === seller)
  if (!item) throw new Error('Menu milik stan Anda tidak ditemukan.')
  return item
}
export function setStock(store: Store, seller: string, id: string, stock: number) {
  if (!Number.isSafeInteger(stock) || stock < 0) throw new Error('Stok harus berupa bilangan bulat nol atau lebih.')
  const item = ownMenu(store, seller, id)
  item.stock = stock
  recordActivity(store, 'Stok ' + item.name + ' diperbarui menjadi ' + stock + ' porsi')
}
export function saveMenu(store: Store, seller: string, id: string | null, draft: MenuDraft, original?: MenuItem) {
  requireRole(store, seller, 'seller')
  if (!draft.name.trim() || !draft.description.trim() || !draft.category.trim() || !draft.imagePath) throw new Error('Lengkapi nama, deskripsi, kategori dan gambar.')
  if (![draft.price, draft.stock].every(n => Number.isSafeInteger(n) && n >= 0)) throw new Error('Harga dan stok harus berupa bilangan bulat nol atau lebih.')
  const values = { ...draft, name: draft.name.trim(), description: draft.description.trim() }
  if (id) {
    const current = ownMenu(store, seller, id)
    if (original && JSON.stringify(current) !== JSON.stringify(original)) {
      throw new Error('Data menu berubah sejak formulir dibuka. Tutup dan buka kembali untuk memuat stok terbaru.')
    }
    Object.assign(current, values)
  } else store.menu.push({ ...values, sellerId: seller, id: crypto.randomUUID() })
  recordActivity(store, values.name + (id ? ' diperbarui' : ' ditambahkan ke katalog'))
}

export function deactivateMenu(store: Store, seller: string, id: string) {
  const item = ownMenu(store, seller, id)
  item.active = false
  recordActivity(store, item.name + ' dinonaktifkan dari katalog')
}
