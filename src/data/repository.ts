import { storeSchema, type Store } from '../domain/store'
import { createSeed } from './seed'

export const storeKey = 'kantinku:store:v1'
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>
type Problem = 'unavailable' | 'invalid' | 'version'

export class StoreError extends Error {
  constructor(readonly problem: Problem, message: string) {
    super(message)
    this.name = 'StoreError'
  }
}

function parseStore(raw: string): { store: Store; migrated: boolean } {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new StoreError('invalid', 'Data demo tersimpan tidak dapat dibaca.')
  }
  const version = value && typeof value === 'object' && 'schemaVersion' in value ? value.schemaVersion : null
  if (version !== null && version !== 1 && version !== 2) {
    throw new StoreError('version', 'Versi data tersimpan berbeda dari versi aplikasi ini.')
  }
  const migrated = version === 1
  const parsed = storeSchema.safeParse(migrated ? { ...Object(value), schemaVersion: 2 } : value)
  if (!parsed.success) throw new StoreError('invalid', 'Struktur data demo tersimpan tidak valid.')
  const store = parsed.data
  if (migrated) {
    const seed = createSeed()
    for (const account of seed.users) {
      const existing = store.users.find(person => person.id === account.id)
      if (existing && existing.role === account.role && existing.email === account.email) {
        existing.salt = account.salt
        existing.verifier = account.verifier
      } else if (!existing && !store.users.some(person => person.email === account.email)) {
        store.users.push(account)
      }
    }
    for (const item of store.menu) item.imagePath ??= seed.menu.find(row => row.id === item.id)?.imagePath
  }
  return { store, migrated }
}

export function createRepository(getStorage: () => StoragePort) {
  const subscribers = new Set<() => void>()

  function persist(store: Store): Store {
    const valid = storeSchema.parse(store)
    try {
      getStorage().setItem(storeKey, JSON.stringify(valid))
    } catch {
      throw new StoreError('unavailable', 'Penyimpanan browser gagal menyimpan data demo.')
    }
    return valid
  }

  function load(): Store {
    let raw: string | null
    try {
      raw = getStorage().getItem(storeKey)
    } catch {
      throw new StoreError('unavailable', 'Penyimpanan browser tidak dapat diakses.')
    }
    if (raw === null) return persist(createSeed())
    const { store, migrated } = parseStore(raw)
    return migrated ? persist(store) : store
  }

  function publish(next: Store): Store {
    const saved = persist(next)
    subscribers.forEach(notify => notify())
    return saved
  }

  return {
    load,
    update(change: (current: Store) => Store) { return publish(change(load())) },
    reset() { return publish({ ...createSeed(), generation: crypto.randomUUID() }) },
    subscribe(notify: () => void) {
      subscribers.add(notify)
      return () => { subscribers.delete(notify) }
    }
  }
}
