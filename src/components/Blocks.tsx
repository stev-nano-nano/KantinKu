import type { ReactNode } from 'react'
import { Search } from 'lucide-react'

export function Heading({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return <header className="work-heading"><div><h1>{title}</h1>{text && <p>{text}</p>}</div>{action}</header>
}
export function Stats({ values }: { values: [string, string | number][] }) {
  return <dl className="stats">{values.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
}
export function SearchBox({ label, value, set }: { label: string; value: string; set: (v: string) => void }) {
  return <label className="searchbox"><Search size={17} /><input aria-label={label} placeholder={label} type="search" value={value} onChange={e => set(e.target.value)} /></label>
}
export const dateTime = (date: string) => new Date(date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
export function Empty({ children }: { children: ReactNode }) { return <p className="panel empty">{children}</p> }
