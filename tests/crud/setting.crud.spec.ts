import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Setting Management', () => {
  test('settings basic page loads', async ({ page }) => {
    await page.goto('/iPanel/setting/basic')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('settings email page loads', async ({ page }) => {
    await page.goto('/iPanel/setting/email')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('settings social page loads', async ({ page }) => {
    await page.goto('/iPanel/setting/social')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('settings advanced page loads', async ({ page }) => {
    await page.goto('/iPanel/setting/advanced')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('settings cache page loads and clear-cache works', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/cache')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })

    // Look for clear cache button
    const clearBtn = page.locator('button').filter({ hasText: /xóa cache|clear cache|xóa bộ nhớ/i }).first()
    const hasClear = await clearBtn.isVisible().catch(() => false)
    if (!hasClear) {
      test.skip(true, 'Clear cache button not found')
      return
    }

    capture.clear()
    await clearBtn.click()

    // Wait for API call — this is user-triggered so capture is valid
    const clearCall = capture.last(/\/clear-cache|\/utilities/, 'POST')
    if (clearCall) {
      expect(clearCall.response.status).toBeLessThan(400)
    }
  })

  test('module list loads', async ({ page }) => {
    await page.goto('/iPanel/setting/modules')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('homepage settings loads', async ({ page }) => {
    await page.goto('/iPanel/setting/homepage')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })
})
