import geprek from '../assets/nasi-ayam-geprek.jpg'
import mie from '../assets/mie-ayam.jpg'
import teh from '../assets/es-teh.jpg'

const foodPhotos = { geprek, mie, teh }
interface PhotoProps {
  item: { name: string; imagePath?: string; category?: string }
  featured?: boolean
}

export function FoodImage({ item, featured = false }: PhotoProps) {
  const fallback = item.category === 'Minuman' ? teh : geprek
  const src = item.imagePath?.startsWith('data:image/') ? item.imagePath :
    foodPhotos[item.imagePath as keyof typeof foodPhotos] ?? fallback
  return <img className={featured ? undefined : 'food-photo'} src={src} alt={item.name}
    loading={featured ? 'eager' : 'lazy'} fetchPriority={featured ? 'high' : undefined}
    onError={event => {
      const image = event.currentTarget
      if (image.getAttribute('src') !== fallback) image.src = fallback
    }} />
}
