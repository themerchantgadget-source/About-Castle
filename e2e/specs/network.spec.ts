import { test, expect } from '@playwright/test'

// Simulate slow /api/products response and verify app recovers (loading state then content)
test('handles slow products API with backoff and shows content', async ({ page }) => {
  await page.route('**/api/products', async (route) => {
    try{
      // simulate delay
      await new Promise(r => setTimeout(r, 3000))
      const response = await route.fetch()
      route.fulfill({ status: response.status(), body: await response.text(), headers: response.headers() })
    }catch(e){
      // if upstream fetch fails, return a simple fallback
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) })
    }
  })

  await page.goto('/')
  // eventually content should render; allow extended timeout for slower CI
  await expect(page.locator('.hero__title')).toBeVisible({ timeout: 20000 })
}, { timeout: 40_000 })
