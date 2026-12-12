import type { Cart, MenuItem, Order, PickupSlot, User } from '../domain/store'

export type Account = Pick<User, 'id' | 'name' | 'role' | 'email' | 'active'>
export interface Stall {
  id: string; sellerId: string; name: string; description: string; location: string; hours: string
  imagePath: string; active: boolean; open: boolean; ownerActive: boolean; availableCount: number; completed: number
}
export interface Food extends MenuItem { stallId: string; stallName: string; orderable: boolean; sold: number; version: number }
export interface Ticket extends Order { stallId: string; studentName: string; stallName: string; history: { status: Order['status']; at: string; actorName: string; actorId: string }[] }
export interface View {
  user: Account | null; users: Account[]; menu: Food[]; stalls: Stall[]; orders: Ticket[]
  cart: (Cart & { revision: string; quote: string }) | null; slots: PickupSlot[]
  categories: string[]; activity: { actorId: string; message: string; at: string }[]
  recommendations: Record<'menuPopular' | 'menuNew' | 'menuPicks' | 'stallPicks' | 'stallPopular' | 'stallNew', string[]>
}
export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api' + path, { method, credentials: 'same-origin', cache: 'no-store',
    headers: { 'X-KantinKu-Request': '1', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body) })
  .catch(() => { throw new Error('KantinKu belum dapat dihubungi. Periksa koneksi Anda, lalu coba lagi.') })
  const payload = await response.json().catch(() => null)
  if (!response.ok || typeof payload !== 'object' || payload === null || !('data' in payload)) throw new Error(typeof payload?.error === 'string' ? payload.error : 'Permintaan belum dapat diproses. Silakan coba lagi.')
  return payload.data
}
export function byIds<T extends { id: string }>(rows: T[], ids: string[]) {
  const index = new Map(rows.map(row => [row.id, row]))
  return ids.flatMap(id => index.get(id) ?? [])
}
