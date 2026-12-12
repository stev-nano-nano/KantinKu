import type { FullConfig } from '@playwright/test'
import { preview } from 'vite'

export default async function startPreview(config: FullConfig) {
  const baseURL = config.projects[0]?.use.baseURL
  if (!baseURL) throw new Error('Alamat server pratinjau belum ditetapkan.')
  const url = new URL(baseURL)
  const server = await preview({
    configFile: false,
    preview: { host: url.hostname, port: Number(url.port), strictPort: true }
  })
  return () => server.close()
}
