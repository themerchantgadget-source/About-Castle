import { test, expect } from '@playwright/test'

test('hero and CTA visible on load', async ({ page }) => {
  await page.goto('http://localhost:3000')
  await expect(page.locator('.hero__title')).toBeVisible()
  await expect(page.locator('.btn-primary')).toBeVisible()
})

// adversarial scenario: ensure fallback shows when /api/products is unreachable
// NOTE: this test assumes the app fetches /api/products on mount — adjust as needed.
