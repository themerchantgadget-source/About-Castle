import { test, expect } from '@playwright/test'

// Simulate corrupted localStorage and verify repairPersistedStore runs and replaces malformed data
test('repairs corrupted persisted store on startup', async ({ page }) => {
  // set malformed persisted state before page load
  await page.addInitScript(() => {
    try { localStorage.setItem('about-market-store-v1', 'this-is-not-json') } catch (e) {}
  })

  await page.goto('http://localhost:3000')
  // allow startup to run
  await page.waitForTimeout(1000)

  const raw = await page.evaluate(() => localStorage.getItem('about-market-store-v1'))
  // parsed should be valid JSON and contain cart and selection keys
  const parsed = JSON.parse(raw || '{}')
  expect(parsed).toHaveProperty('cart')
  expect(parsed).toHaveProperty('selection')
})
