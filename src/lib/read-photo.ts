export async function readPhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 350_000) {
    throw new Error('Pilih foto JPEG, PNG, atau WebP berukuran maksimal 350 KB.')
  }
  const message = 'Foto tidak dapat dibaca. Silakan pilih berkas lain.'
  try {
    const preview = await createImageBitmap(file)
    preview.close()
  } catch { throw new Error(message) }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error(message))
    reader.readAsDataURL(file)
  })
}
