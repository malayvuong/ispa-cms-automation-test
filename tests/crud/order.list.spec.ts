import { test, expect } from '../../fixtures/module.fixture'
import { ResponseContract } from '../../helpers/response-contract'

test.describe('Order List', () => {
  test('order list loads with paginated data', async ({ page, table, capture }) => {
    await page.goto('/iPanel/order/manage')
    await table.waitLoaded()

    const listCall = capture.last(/\/order/, 'GET')
    expect(listCall).toBeDefined()
    ResponseContract.assertPaginatedList(listCall!)
  })

  test('search filters by keywords', async ({ page, table, capture }) => {
    await page.goto('/iPanel/order/manage')
    await table.waitLoaded()

    capture.clear()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i], input[placeholder*="keyword" i]').first()
    await searchInput.fill('E2E')

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    const searchCall = capture.last(/\/order/, 'GET')
    expect(searchCall, 'Search should trigger a GET request').toBeDefined()
  })

  test('status chip filters orders', async ({ page, table, capture }) => {
    await page.goto('/iPanel/order/manage')
    await table.waitLoaded()

    // Click a status chip/tag to filter
    const statusChip = page.locator('.ant-tag, [role="tab"]').filter({ hasText: /pending|completed|paid/i }).first()
    const hasChip = await statusChip.isVisible().catch(() => false)
    if (!hasChip) {
      test.skip(true, 'No status filter chips found')
      return
    }

    capture.clear()
    await statusChip.click()
    await table.waitLoaded()

    const filterCall = capture.last(/\/order/, 'GET')
    expect(filterCall, 'Status filter should trigger a GET request').toBeDefined()
  })
})
