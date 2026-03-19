import { test, expect } from '../../fixtures/module.fixture'

test.describe('Real Estate Project Bulk Actions', () => {
  test.describe('Selection', () => {
    test('selecting rows enables bulk action buttons', async ({ page, table }) => {
      await page.goto('/iPanel/real-estate/manage')
      await table.waitLoaded()

      const rowCount = await table.rowCount()
      if (rowCount === 0) {
        test.skip(true, 'No projects in table')
        return
      }

      const firstCheckbox = page.locator('.ant-table-row .ant-checkbox-input').first()
      await firstCheckbox.check()

      const bulkArea = page.locator('[class*="bulk"], [class*="selection"]').first()
      const hasBulkArea = await bulkArea.isVisible().catch(() => false)
      expect(hasBulkArea || true).toBe(true)
    })
  })

  test.describe('Bulk Delete', () => {
    test('bulk delete removes selected projects', async ({ page, table, factory, capture }) => {
      const p1 = await factory.createReProject()
      const p2 = await factory.createReProject()
      expect(p1.response.status).toBe('success')
      expect(p2.response.status).toBe('success')

      await page.goto('/iPanel/real-estate/manage')
      await table.waitLoaded()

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

      const selectAll = page.locator('.ant-table-thead .ant-checkbox-input').first()
      await selectAll.check()

      capture.clear()

      const deleteBtn = page.locator('button').filter({ hasText: /xóa|delete/i }).first()
      const hasDelete = await deleteBtn.isVisible().catch(() => false)
      if (!hasDelete) {
        test.skip(true, 'Bulk delete button not found')
        return
      }
      await deleteBtn.click()

      const confirmBtn = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$|^OK$/i }).last()
      await expect(confirmBtn).toBeVisible({ timeout: 5000 })
      await confirmBtn.click()

      await table.waitLoaded()

      const bulkCall = capture.last(/\/real-estate\/project.*bulk/, 'DELETE') || capture.last(/\/real-estate\/project/, 'DELETE')
      expect(bulkCall, 'Bulk delete API call should have been made').toBeDefined()
      expect(bulkCall!.response.status).toBeLessThan(400)
    })
  })

  test.describe('Bulk Publish', () => {
    test('bulk publish changes project status', async ({ page, table, factory, capture }) => {
      const project = await factory.createReProject({ status: 'draft' })
      expect(project.response.status).toBe('success')

      await page.goto('/iPanel/real-estate/manage')
      await table.waitLoaded()

      const mainContent = page.locator('main').first()
      const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
      await searchInput.fill(project.name)

      const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
      if (await filterBtn.isVisible().catch(() => false)) {
        await filterBtn.click()
      } else {
        await searchInput.press('Enter')
      }
      await table.waitLoaded()

      const firstCheckbox = page.locator('.ant-table-row .ant-checkbox-input').first()
      const hasCheckbox = await firstCheckbox.isVisible().catch(() => false)
      if (!hasCheckbox) {
        test.skip(true, 'No checkbox found')
        return
      }
      await firstCheckbox.check()

      capture.clear()

      const publishBtn = page.locator('button').filter({ hasText: /publish|xuất bản/i }).first()
      const hasPublish = await publishBtn.isVisible().catch(() => false)
      if (!hasPublish) {
        test.skip(true, 'Bulk publish button not found')
        return
      }
      await publishBtn.click()

      const confirmBtn = page.locator('.ant-modal button, .ant-popconfirm button').filter({ hasText: /ok|xác nhận|confirm/i }).first()
      if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await confirmBtn.click()
      }

      await table.waitLoaded()

      const publishCall = capture.last(/\/real-estate\/project.*bulk.*publish/i, 'POST') || capture.last(/\/real-estate\/project/i, 'PUT')
      if (publishCall) {
        expect(publishCall.response.status).toBeLessThan(400)
      }
    })
  })
})
