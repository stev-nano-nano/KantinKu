import { Link } from 'react-router-dom'

export function BrandLogo() {
  return <img src="/kantinku-logo.png" alt="KantinKu" width={73} height={48} />
}

export function Brand() {
  return <Link className="brand" to="/" aria-label="KantinKu, beranda">
    <BrandLogo />
  </Link>
}
