import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { localApi } from './server/vite-plugin.mjs'

export default defineConfig({
  plugins: [localApi(), react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    fs: { deny: ['**/var/**', '**/release/**', '**/backups/**', '**/*.sqlite*', '**/*.db*', '**/server/**', '**/tests/**', '**/docs/**', '**/*.md', '.env', '.env.*', '*.{crt,pem}', '**/.git/**'] }
  }
})
