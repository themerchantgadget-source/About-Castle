import { test, expect } from '@playwright/test'

// Return malformed JSON from /api/products and assert the client falls back to static data or shows error
test('falls back to static products when API returns malformed payload', async ({ page }) => {
  await page.route('**/api/products', (route) => {
    route.fulfill({ status: 200, contentType: 'application/json', body: '{ invalid-json' })
  })

  await page.goto('http://localhost:3000')
  // The client fetchProductsWithValidation should catch parsing and then use fallback file
  // Assert that at least one product button exists (from fallback)
  await expect(page.locator('button[aria-label^="Select"]').first()).toBeVisible({ timeout: 5000 })
})
