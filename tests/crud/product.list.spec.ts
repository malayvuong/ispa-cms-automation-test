import { test, expect } from '../../fixtures/module.fixture'
import { ResponseContract } from '../../helpers/response-contract'

test.describe('Product List', () => {
  test('list loads with paginated data', async ({ page, table, capture }) => {
    await page.goto('/iPanel/product/manage')
    await table.waitLoaded()

    const listCall = capture.last(/\/product/, 'GET')
    expect(listCall).toBeDefined()
    ResponseContract.assertPaginatedList(listCall!)
  })

  test('search filters results', async ({ page, table, capture }) => {
    await page.goto('/iPanel/product/manage')
    await table.waitLoaded()

    capture.clear()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill('test')

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    const searchCall = capture.last(/\/product/, 'GET')
    expect(searchCall, 'Search should trigger a GET request').toBeDefined()
  })

  test('pagination navigates between pages', async ({ page, table, capture }) => {
    await page.goto('/iPanel/product/manage')
    await table.waitLoaded()

    const page2Btn = page.locator('.ant-pagination-item[title="2"]')
    const hasPage2 = await page2Btn.isVisible().catch(() => false)
    if (!hasPage2) {
      test.skip(true, 'Not enough data for pagination')
      return
    }

    capture.clear()
    await table.goToPage(2)

    const pageCall = capture.last(/\/product/, 'GET')
    expect(pageCall, 'Page 2 should trigger a GET request').toBeDefined()
  })
})
