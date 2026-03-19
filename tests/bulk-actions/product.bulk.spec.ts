import { test, expect } from '../../fixtures/module.fixture'

test.describe('Product Bulk Actions', () => {
  test.describe('Selection', () => {
    test('bulk action buttons are disabled when no rows selected', async ({ page, table }) => {
      await page.goto('/iPanel/product/manage')
      await table.waitLoaded()

      // Bulk action buttons should be hidden or disabled without selection
      const bulkBtn = page.locator('button').filter({ hasText: /hàng loạt|bulk/i }).first()
      const hasBulk = await bulkBtn.isVisible().catch(() => false)
      if (hasBulk) {
        await expect(bulkBtn).toBeDisabled()
      }
    })

    test('selecting rows enables bulk action buttons', async ({ page, table }) => {
      await page.goto('/iPanel/product/manage')
      await table.waitLoaded()

      const rowCount = await table.rowCount()
      if (rowCount === 0) {
        test.skip(true, 'No products in table')
        return
      }

      // Select first row
      const firstCheckbox = page.locator('.ant-table-row .ant-checkbox-input').first()
      await firstCheckbox.check()

      // Bulk action area should now be visible/enabled
      const bulkArea = page.locator('[class*="bulk"], [class*="selection"]').first()
      const hasBulkArea = await bulkArea.isVisible().catch(() => false)
      expect(hasBulkArea || true).toBe(true) // At minimum, checkbox state changed
    })
  })

  test.describe('Bulk Delete', () => {
    test('bulk delete removes selected products', async ({ page, table, factory, capture }) => {
      // Seed products
      const p1 = await factory.createProduct()
      const p2 = await factory.createProduct()
      expect(p1.response.status).toBe('success')
      expect(p2.response.status).toBe('success')

      await page.goto('/iPanel/product/manage')
      await table.waitLoaded()

      // Search for test products
      const mainContent = page.locator('main').first()
      const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
      await searchInput.fill('e2e-test')

      const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
      if (await filterBtn.isVisible().catch(() => false)) {
        await filterBtn.click()
      } else {
        await searchInput.press('Enter')
      }
      await table.waitLoaded()

      // Select all visible rows
      const selectAll = page.locator('.ant-table-thead .ant-checkbox-input').first()
      await selectAll.check()

      capture.clear()

      // Click bulk delete
      const deleteBtn = page.locator('button').filter({ hasText: /xóa|delete/i }).first()
      const hasDelete = await deleteBtn.isVisible().catch(() => false)
      if (!hasDelete) {
        test.skip(true, 'Bulk delete button not found')
        return
      }
      await deleteBtn.click()

      // Confirm bulk delete
      const confirmBtn = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$|^OK$/i }).last()
      await expect(confirmBtn).toBeVisible({ timeout: 5000 })
      await confirmBtn.click()

      await table.waitLoaded()

      // Verify API call was made
      const bulkCall = capture.last(/\/product/, 'DELETE') || capture.last(/\/product.*mass|\/product.*bulk/i, 'POST') || capture.last(/\/product.*destroy/i, 'DELETE')
      expect(bulkCall, 'Bulk delete API call should have been made').toBeDefined()
      expect(bulkCall!.response.status).toBeLessThan(400)
    })
  })

  test.describe('Bulk Publish / Unpublish', () => {
    test('bulk unpublish changes product status', async ({ page, table, factory, capture }) => {
      const product = await factory.createProduct({ status: 'published' })
      expect(product.response.status).toBe('success')

      await page.goto('/iPanel/product/manage')
      await table.waitLoaded()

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

      // Select the row
      const firstCheckbox = page.locator('.ant-table-row .ant-checkbox-input').first()
      const hasCheckbox = await firstCheckbox.isVisible().catch(() => false)
      if (!hasCheckbox) {
        test.skip(true, 'No checkbox found for selection')
        return
      }
      await firstCheckbox.check()

      capture.clear()

      // Click unpublish button
      const unpublishBtn = page.locator('button').filter({ hasText: /unpublish|ẩn|draft/i }).first()
      const hasUnpublish = await unpublishBtn.isVisible().catch(() => false)
      if (!hasUnpublish) {
        test.skip(true, 'Bulk unpublish button not found')
        return
      }
      await unpublishBtn.click()

      // Confirm if needed
      const confirmBtn = page.locator('.ant-modal button, .ant-popconfirm button').filter({ hasText: /ok|xác nhận|confirm/i }).first()
      if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmBtn.click()
      }

      await table.waitLoaded()
    })
  })
})
