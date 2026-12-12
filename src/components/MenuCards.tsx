import { Link } from 'react-router-dom'
import { useApp } from '../app/context'
import type { Food } from '../data/api'
import { rupiah } from '../lib/rupiah'
import { FoodImage } from './Food'
import { Empty } from './Blocks'

export function MenuCards({ items }: { items: Food[] }) {
  const { user } = useApp()
  if (!items.length) return <Empty>Belum ada menu yang sesuai.</Empty>
  return <div className="food-grid">{items.map(item => <article className="food-card" key={item.id}>
    <FoodImage item={item} /><div><small>{item.category} · {item.stallName}</small><h3>{item.name}</h3><p>{item.description}</p>
    <div className="spread"><strong>{rupiah(item.price)}</strong><span className="pill">{!item.stock ? 'Habis' : item.orderable ? item.stock + ' porsi' : 'Tutup'}</span></div>
    {(user?.role === 'student' || (!user && item.orderable && item.stock > 0)) && <Link className="button secondary" to={user ? '/student/menu/' + item.id : '/login?order=1&menu=' + item.id}>{user ? 'Lihat detail' : 'Pesan menu'}</Link>}
    </div></article>)}</div>
}
