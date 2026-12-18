import { defineConfig } from '@playwright/test'
const baseURL = process.env.LAB_URL || 'http://127.0.0.1:3211'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  fullyParallel: true,
  timeout: 60000,
  expect: { timeout: 7500 },
  use: {
    baseURL,
    viewport: { width: 1380, height: 960 },
    timezoneId: 'Asia/Kolkata',
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : undefined,
    screenshot: 'only-on-failure',
  },
  webServer: process.env.LAB_URL
    ? undefined
    : {
        command: 'npm run start -- --hostname 127.0.0.1 --port 3211',
        url: baseURL,
        reuseExistingServer: true,
      },
})
