import { z } from 'zod'

const text = z.string().trim().min(1)
const amount = z.number().int().nonnegative()
const quantity = z.number().int().positive()
const role = z.enum(['student', 'seller', 'admin'])
const status = z.enum(['waiting', 'processing', 'ready', 'completed'])

const user = z.strictObject({
  id: text, role, name: text, email: z.email(), active: z.boolean().default(true),
  sessionVersion: amount.default(0), salt: text.optional(), verifier: text.optional()
})
const menuItem = z.strictObject({
  id: text, sellerId: text, name: text, category: text, description: z.string(),
  price: amount, stock: amount, active: z.boolean(), imagePath: text.optional()
})
const cartItem = z.strictObject({ menuId: text, quantity, note: z.string().optional() })
const cart = z.strictObject({ studentId: text, items: z.array(cartItem), pickupSlotId: text.optional() })
const pickupSlot = z.strictObject({ id: text, label: text, startAt: text.optional(), available: z.boolean() })
const orderItem = cartItem.extend({ name: text, unitPrice: amount })
const order = z.strictObject({
  id: text, studentId: text, sellerId: text, items: z.array(orderItem).min(1),
  total: amount, pickupSlotId: text, pickupLabel: text, status,
  createdAt: z.iso.datetime({ offset: true }), updatedAt: z.iso.datetime({ offset: true }),
  completedAt: z.iso.datetime({ offset: true }).optional(),
  history: z.array(z.strictObject({ status, at: z.iso.datetime({ offset: true }) })).optional()
})

export const storeSchema = z.strictObject({
  schemaVersion: z.literal(2), generation: text.default('initial'),
  activity: z.array(z.strictObject({ at: z.iso.datetime({ offset: true }), message: text })).default([]),
  users: z.array(user), menu: z.array(menuItem), carts: z.array(cart),
  slots: z.array(pickupSlot), orders: z.array(order)
})

export type Store = z.infer<typeof storeSchema>
export type Role = z.infer<typeof role>
export type MenuItem = z.infer<typeof menuItem>
export type User = z.infer<typeof user>
export type Cart = z.infer<typeof cart>
export type CartItem = z.infer<typeof cartItem>
export type PickupSlot = z.infer<typeof pickupSlot>
export type Order = z.infer<typeof order>
export type OrderItem = z.infer<typeof orderItem>
export type OrderStatus = z.infer<typeof status>
