import { test, expect } from '../../fixtures/module.fixture'

test.describe('Product Delete', () => {
  test('delete product removes row from table', async ({ page, table, factory, capture }) => {
    const product = await factory.createProduct()
    expect(product.response.status, 'DataFactory.createProduct() failed').toBe('success')

    await page.goto('/iPanel/product/manage')
    await table.waitLoaded()

    // Search for the seeded product
    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(product.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(product.name)

    // Click delete on the row
    capture.clear()
    await table.clickRowDelete(product.name)

    // Confirm deletion
    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/product/, 'DELETE') || capture.last(/\/product.*destroy|\/product.*delete/i, 'POST')
    expect(deleteCall, 'DELETE /product should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(product.name)
  })
})
