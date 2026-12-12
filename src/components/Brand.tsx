import { Soup } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Brand() {
  return <Link className="brand" to="/" aria-label="KantinKu, beranda">
    <span className="brand-icon"><Soup aria-hidden="true" size={24} /></span>
    <span>Kantin<span className="text-primary">Ku</span></span>
  </Link>
}
