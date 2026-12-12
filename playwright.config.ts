import { defineConfig, devices } from '@playwright/test'



export default defineConfig({
  testDir: './tests/browser',
  timeout: 90000,
  reporter: 'list',
  workers: 2,
  use: {
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'mobile', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 800 } } }
  ]
})
