import { createContext, useContext } from 'react'
import type { Account, View } from '../data/api'
import type { Role } from '../domain/store'
export interface AppState {
  store: View; user: Account | null
  login: (email: string, password: string, role: Role) => Promise<View>
  register: (name: string, email: string, password: string, confirm: string, role: Role) => Promise<void>
  logout: () => Promise<void>; reset: () => Promise<void>
  action: <T = boolean>(path: string, method: string, body: unknown, success: string, onError?: (message: string) => void) => Promise<T | undefined>
  notify: (message: string, error?: boolean) => void
}
export const Application = createContext<AppState | null>(null)
export function useApp() {
  const app = useContext(Application)
  if (!app) throw new Error('Konteks aplikasi tidak tersedia.')
  return app
}
