import type { Store } from '../domain/store'

export const demoSellerId = 'stan-03'
const accounts = [
  { id: 'mahasiswa-demo', role: 'student', name: 'Mahasiswa Demo', email: 'mahasiswa@kantinku.test',
    verifier: '3dba982df19d066855215c4c033a2eb9b983a8c49ba3552c86a8e377bab6f084' },
  { id: demoSellerId, role: 'seller', name: 'Kantin Sejahtera', email: 'penjual@kantinku.test',
    verifier: 'c38530245ac977344f7d37cebed190c0f46ebc42d2975c5f2e3fb873530d0def' },
  { id: 'admin-demo', role: 'admin', name: 'Administrator Demo', email: 'admin@kantinku.test',
    verifier: '28b596c493b9c63ffbfb334904362398044ab27f13717e55f536843f161186f1' }
] as const

export function createSeed(): Store {
  return {
    schemaVersion: 2, generation: 'initial', activity: [],
    users: accounts.map(account => ({ ...account, salt: account.id, active: true, sessionVersion: 0 })),
    menu: [
      {
        id: 'ayam-geprek', sellerId: demoSellerId, name: 'Nasi Ayam Geprek', category: 'Makanan',
        description: 'Ayam krispi dengan sambal bawang, nasi hangat, dan lalapan.',
        price: 18000, stock: 15, active: true, imagePath: 'geprek'
      },
      {
        id: 'mie-ayam', sellerId: demoSellerId, name: 'Mie Ayam Jamur', category: 'Makanan',
        description: 'Mi dengan tumis ayam kecap, jamur, dan sawi hijau.',
        price: 15000, stock: 8, active: true, imagePath: 'mie'
      },
      {
        id: 'es-teh', sellerId: demoSellerId, name: 'Es Teh Manis Jumbo', category: 'Minuman',
        description: 'Teh melati dingin dengan gula dan es batu.',
        price: 5000, stock: 30, active: true, imagePath: 'teh'
      }
    ],
    slots: [
      { id: 'istirahat-1', label: '12.00 WIB', available: true },
      { id: 'istirahat-2', label: '12.15 WIB', available: true }
    ],
    carts: [],
    orders: []
  }
}
