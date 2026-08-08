import { defineConfig, devices } from '@playwright/test'

const isCI = !!process.env.CI

export default defineConfig({
  testDir: './e2e/specs',
  timeout: 90_000,
  expect: {
    timeout: 15000
  },
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    // capture traces on first retry to help diagnose flakiness
    trace: 'on-first-retry',
    baseURL: 'http://localhost:3000'
  },
  // When running in CI, allow more retries for flaky tests and constrain workers
  retries: isCI ? 3 : 0,
  workers: isCI ? 1 : undefined,
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:3000',
    timeout: 120 * 1000,
    reuseExistingServer: false
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ],
  reporter: [ ['list'], ['junit', { outputFile: 'playwright-results/junit.xml' }], ['html', { outputFolder: 'playwright-report', open: 'never' }], ['json', { outputFile: 'playwright-results/report.json' }] ]
})
