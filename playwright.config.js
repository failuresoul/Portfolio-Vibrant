import { defineConfig, devices } from '@playwright/test'

// Tests the finished build: run `npm run build` first
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.pw.js',
  outputDir: 'node_modules/.playwright',
  timeout: 150_000,
  expect: { timeout: 20_000 },
  forbidOnly: Boolean(process.env.CI),
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:4174',
    // On your own computer the installed Chrome is used, so nothing has to be downloaded
    channel: process.env.CI ? undefined : 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    trace: 'retain-on-failure',
  },
  webServer: { command: 'npm run preview -- --port 4174 --strictPort --bypass-lock', url: 'http://localhost:4174', reuseExistingServer: false },
})
