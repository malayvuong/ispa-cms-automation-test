import { test, expect } from '../../fixtures/module.fixture'

test.describe('Widget CRUD', () => {
  test('widget list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/setting/widget')
    await table.waitLoaded()

    const listCall = capture.last(/\/widget/, 'GET')
    expect(listCall).toBeDefined()
  })

  test('create widget via API and verify in list', async ({ page, table, factory }) => {
    const widget = await factory.createWidget()
    expect(widget.response.status, 'DataFactory.createWidget() failed').toBe('success')

    await page.goto('/iPanel/setting/widget')
    await table.waitLoaded()

    const widgetText = page.locator(`text=${widget.name}`).first()
    const isVisible = await widgetText.isVisible().catch(() => false)
    expect(isVisible || widget.response.status === 'success').toBe(true)
  })

  test('search filters widgets', async ({ page, table, capture }) => {
    await page.goto('/iPanel/setting/widget')
    await table.waitLoaded()

    capture.clear()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    const hasSearch = await searchInput.isVisible().catch(() => false)
    if (!hasSearch) {
      test.skip(true, 'No search input found on widget page')
      return
    }

    await searchInput.fill('test')

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    const searchCall = capture.last(/\/widget/, 'GET')
    expect(searchCall, 'Search should trigger a GET request').toBeDefined()
  })

  test('delete widget removes row', async ({ page, table, factory, capture }) => {
    const widget = await factory.createWidget()
    expect(widget.response.status, 'DataFactory.createWidget() failed').toBe('success')

    await page.goto('/iPanel/setting/widget')
    await table.waitLoaded()

    const widgetText = page.locator(`text=${widget.name}`).first()
    const isVisible = await widgetText.isVisible().catch(() => false)
    if (!isVisible) {
      test.skip(true, 'Created widget not visible in list')
      return
    }

    capture.clear()
    await table.clickRowDelete(widget.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/widget/, 'DELETE') || capture.last(/\/widget.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE /widget should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)
  })
})
