import geprek from '../assets/nasi-ayam-geprek.jpg'
import mie from '../assets/mie-ayam.jpg'
import teh from '../assets/es-teh.jpg'

const foodPhotos = new Map<string, string>([['geprek', geprek], ['mie', mie], ['teh', teh]])
const catalog = import.meta.glob<string>('../assets/catalog/*.jpg', { eager: true, import: 'default' })
for (const [path, url] of Object.entries(catalog)) {
  const key = path.slice(path.lastIndexOf('/') + 1, -4)
  foodPhotos.set(key, url)
}

export function PhotoOptions({ original }: { original?: string }) {
  return <>
    {original && catalog[`../assets/catalog/${original}.jpg`] && <option value={original}>Foto katalog asli</option>}
    <option value="geprek">Nasi ayam geprek</option>
    <option value="mie">Mie ayam jamur</option>
    <option value="teh">Es teh manis</option>
  </>
}

interface PhotoProps {
  item: { name: string; imagePath?: string; category?: string }
  featured?: boolean
}

export function FoodImage({ item, featured = false }: PhotoProps) {
  const fallback = item.category === 'Minuman' ? teh : geprek
  const src = item.imagePath?.startsWith('data:image/') ? item.imagePath :
    foodPhotos.get(item.imagePath ?? '') ?? fallback
  return <img className={featured ? undefined : 'food-photo'} src={src} alt={item.name}
    loading={featured ? 'eager' : 'lazy'} fetchPriority={featured ? 'high' : undefined}
    onError={event => {
      const image = event.currentTarget
      if (image.getAttribute('src') !== fallback) image.src = fallback
    }} />
}
