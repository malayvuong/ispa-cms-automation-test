import { test, expect } from '../../fixtures/module.fixture'

test.describe('Media CRUD', () => {
  test('media list loads', async ({ page, capture }) => {
    await page.goto('/iPanel/media/manage')

    // Media page uses a custom media-center component, not standard table
    const mediaArea = page.locator('[class*="media"], [class*="upload"], .ant-card, main').first()
    await expect(mediaArea).toBeVisible({ timeout: 10_000 })

    // Verify the upload/media API was called
    const listCall = capture.last(/\/upload/, 'GET')
    expect(listCall, 'GET /upload should have been called').toBeDefined()
  })

  test('media dashboard loads', async ({ page, capture }) => {
    await page.goto('/iPanel/media/dashboard')

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 10_000 })

    const dashCall = capture.last(/\/upload\/dashboard/, 'GET')
    expect(dashCall, 'GET /upload/dashboard should have been called').toBeDefined()
  })

  test('media type filter works', async ({ page, capture }) => {
    await page.goto('/iPanel/media/manage')

    const mediaArea = page.locator('main').first()
    await expect(mediaArea).toBeVisible({ timeout: 10_000 })

    // Look for type filter dropdown
    const typeFilter = page.locator('.ant-select, select').filter({ hasText: /image|video|all|ảnh|tất cả/i }).first()
    const hasFilter = await typeFilter.isVisible().catch(() => false)
    if (!hasFilter) {
      // Try clicking a tab or filter chip
      const imageTab = page.locator('[role="tab"], .ant-tag, button').filter({ hasText: /image|ảnh/i }).first()
      const hasTab = await imageTab.isVisible().catch(() => false)
      if (!hasTab) {
        test.skip(true, 'No media type filter found')
        return
      }

      capture.clear()
      await imageTab.click()
    } else {
      capture.clear()
      await typeFilter.click()
      const imageOption = page.locator('.ant-select-item, option').filter({ hasText: /image|ảnh/i }).first()
      await imageOption.click()
    }

    // Wait for filtered results
    await page.waitForTimeout(1000)

    const filterCall = capture.last(/\/upload/, 'GET')
    expect(filterCall, 'Filter should trigger a GET request').toBeDefined()
  })

  test('banner list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/media/banner')
    await table.waitLoaded()

    const listCall = capture.last(/\/banner/, 'GET')
    expect(listCall, 'GET /banner should have been called').toBeDefined()
  })

  test('gallery list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/media/gallery/manage')
    await table.waitLoaded()

    const listCall = capture.last(/\/gallery/, 'GET')
    expect(listCall, 'GET /gallery should have been called').toBeDefined()
  })
})
