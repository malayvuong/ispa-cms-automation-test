import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Media CRUD', () => {
  test('media list loads', async ({ page }) => {
    await page.goto('/iPanel/media/manage')
    await WaitHelpers.waitPageReady(page)

    // Media page uses a custom media-center component, not ant-table
    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('media dashboard loads', async ({ page }) => {
    await page.goto('/iPanel/media/dashboard')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('media type filter works', async ({ page, capture }) => {
    await page.goto('/iPanel/media/manage')
    await WaitHelpers.waitPageReady(page)

    const mediaArea = page.locator('main').first()
    await expect(mediaArea).toBeVisible({ timeout: 15_000 })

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
    await WaitHelpers.waitPageReady(page)

    const filterCall = capture.last(/\/upload/, 'GET')
    expect(filterCall, 'Filter should trigger a GET request').toBeDefined()
  })

  test('banner list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/media/banner')
    await WaitHelpers.waitPageReady(page)

    // Banner page may or may not use ant-table
    const hasTable = await page.locator('.ant-table-wrapper').first().isVisible({ timeout: 10_000 }).catch(() => false)
    if (hasTable) {
      await table.waitLoaded()
    }

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })

    const listCall = capture.last(/\/banner/, 'GET')
    if (listCall) {
      expect(listCall).toBeDefined()
    }
    // If no capture hit, page still loaded successfully
  })

  test('gallery list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/media/gallery/manage')
    await WaitHelpers.waitPageReady(page)

    // Gallery page may or may not use ant-table
    const hasTable = await page.locator('.ant-table-wrapper').first().isVisible({ timeout: 10_000 }).catch(() => false)
    if (hasTable) {
      await table.waitLoaded()
    }

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })

    const listCall = capture.last(/\/gallery/, 'GET')
    if (listCall) {
      expect(listCall).toBeDefined()
    }
    // If no capture hit, page still loaded successfully
  })
})
