import { test, expect } from '../../fixtures/module.fixture'
import { ResponseContract } from '../../helpers/response-contract'

test.describe('Post List', () => {
  test('list loads with paginated data', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    // Verify the list API was called
    const listCall = capture.last(/\/post/, 'GET')
    expect(listCall).toBeDefined()
    ResponseContract.assertPaginatedList(listCall!)
  })

  test('search filters results', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    capture.clear()

    // Use the module search input (inside main content, not global header)
    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill('test')

    // Click the Lọc (Filter) button or press Enter to trigger search
    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    // Assert a GET request was made after search
    const searchCall = capture.last(/\/post/, 'GET')
    expect(searchCall, 'Search should trigger a GET request').toBeDefined()
  })

  test('pagination navigates between pages', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    // Check if page 2 button is enabled and clickable
    const page2Btn = page.locator('.ant-pagination-item[title="2"]')
    const hasPage2 = await page2Btn.isVisible().catch(() => false)
    if (!hasPage2) {
      test.skip(true, 'Not enough data for pagination (single page)')
      return
    }

    capture.clear()
    await table.goToPage(2)

    const pageCall = capture.last(/\/post/, 'GET')
    expect(pageCall, 'Page 2 should trigger a GET request').toBeDefined()
  })

  test('sort by column header', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    // Check if any sortable column header exists
    const sortableHeader = page.locator('th.ant-table-column-has-sorters, .ant-table-column-sorters').first()
    const hasSortable = await sortableHeader.isVisible().catch(() => false)
    if (!hasSortable) {
      test.skip(true, 'No sortable columns found')
      return
    }

    capture.clear()
    await sortableHeader.click()
    await table.waitLoaded()

    const sortCall = capture.last(/\/post/, 'GET')
    expect(sortCall, 'Sort should trigger a GET request').toBeDefined()
  })
})
