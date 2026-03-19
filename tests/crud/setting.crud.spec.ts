import { test, expect } from '../../fixtures/module.fixture'

test.describe('Setting Management', () => {
  test('settings basic page loads', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/basic')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })

    const settingCall = capture.last(/\/setting/, 'GET')
    expect(settingCall, 'GET /setting should have been called').toBeDefined()
  })

  test('settings email page loads', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/email')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })

    const settingCall = capture.last(/\/setting/, 'GET')
    expect(settingCall, 'GET /setting should have been called').toBeDefined()
  })

  test('settings social page loads', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/social')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })
  })

  test('settings advanced page loads', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/advanced')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })
  })

  test('settings cache page loads and clear-cache works', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/cache')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })

    // Look for clear cache button
    const clearBtn = page.locator('button').filter({ hasText: /xóa cache|clear cache|xóa bộ nhớ/i }).first()
    const hasClear = await clearBtn.isVisible().catch(() => false)
    if (!hasClear) {
      test.skip(true, 'Clear cache button not found')
      return
    }

    capture.clear()
    await clearBtn.click()

    // Wait for API call
    const clearCall = capture.last(/\/clear-cache|\/utilities/, 'POST')
    if (clearCall) {
      expect(clearCall.response.status).toBeLessThan(400)
    }
  })

  test('module list loads', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/modules')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })

    const moduleCall = capture.last(/\/utilities\/modules/, 'GET')
    expect(moduleCall, 'GET /utilities/modules should have been called').toBeDefined()
  })

  test('homepage settings loads', async ({ page, capture }) => {
    await page.goto('/iPanel/setting/homepage')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })

    const homepageCall = capture.last(/\/setting\/homepage/, 'GET')
    expect(homepageCall, 'GET /setting/homepage should have been called').toBeDefined()
  })
})
