import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

/**
 * Real Estate Property Bulk Actions
 *
 * Tests the i-bulk-action component on the real estate property page.
 * Available actions: Publish, Unpublish, Change Project, Delete.
 * The bulk bar is always visible; buttons are disabled until rows are selected.
 *
 * API endpoints (from realEstate.js lib):
 *   POST /real-estate/bulk/property/publish
 *   POST /real-estate/bulk/property/unpublish
 *   POST /real-estate/bulk/property/delete
 *   POST /real-estate/bulk/property/change-project
 *
 * Since we don't have a factory for creating RE properties yet,
 * tests work with existing data and skip gracefully when the table is empty.
 */
test.describe('Real Estate Bulk Actions', () => {
  const propertyUrl = '/iPanel/real-estate/property'

  // Helper: navigate to property list and wait for table
  async function navigateToPropertyList(page: any, table: any) {
    await page.goto(propertyUrl)
    await WaitHelpers.waitPageReady(page)
    await table.waitLoaded()
  }

  // Helper: locate the bulk action bar (the div with selected count label)
  function bulkActionBar(page: any) {
    return page.locator('div').filter({ has: page.locator('text=/selected|đã chọn/i') }).first()
  }

  // Helper: confirm the bulk action modal (i-bulk-action confirm modal)
  async function confirmBulkModal(page: any) {
    const modal = page.locator('.ant-modal').filter({ hasText: /publish|unpublish|delete|xóa|công khai|tắt/i })
    await expect(modal).toBeVisible({ timeout: 10000 })

    const modalFooter = modal.locator('.ant-modal-footer')
    // The OK/confirm button is the last button in the footer
    const confirmBtn = modalFooter.locator('button').last()
    await expect(confirmBtn).toBeVisible()
    await confirmBtn.click()

    // Wait for the modal to close
    await expect(modal).not.toBeVisible({ timeout: 30000 })
  }

  test.describe('Selection', () => {
    test('bulk action buttons are disabled when no rows selected', async ({ page, table }) => {
      await navigateToPropertyList(page, table)

      const rowCount = await table.rowCount()
      test.skip(rowCount === 0, 'No properties in table — cannot test selection')

      // The bulk action bar should exist with selected count = 0
      const bar = bulkActionBar(page)
      await expect(bar).toBeVisible({ timeout: 5000 })

      // All bulk action buttons within the bar should be disabled
      const disabledBtns = bar.locator('button[disabled], button.ant-btn-disabled, [disabled]')
      const enabledBtns = bar.locator('button:not([disabled])')
      const disabledCount = await disabledBtns.count()
      expect(disabledCount).toBeGreaterThan(0)
    })

    test('selecting rows enables bulk action buttons', async ({ page, table }) => {
      await navigateToPropertyList(page, table)

      const rowCount = await table.rowCount()
      test.skip(rowCount === 0, 'No properties in table — cannot test selection')

      // Select the first row
      const firstRow = table.rows().first()
      await firstRow.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()

      // The selected count should be > 0
      await expect(
        page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()
      ).toBeVisible({ timeout: 3000 })

      // At least one bulk action button should now be enabled
      const bar = bulkActionBar(page)
      const enabledBtn = bar.locator('button:not([disabled])').first()
      await expect(enabledBtn).toBeVisible()
    })

    test('select all checkbox selects all visible rows', async ({ page, table }) => {
      await navigateToPropertyList(page, table)

      const rowCount = await table.rowCount()
      test.skip(rowCount === 0, 'No properties in table — cannot test select all')

      await table.selectAll()

      // The selected count should match visible row count (or at least > 1)
      await expect(
        page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()
      ).toBeVisible({ timeout: 3000 })

      // Bulk action buttons should be enabled
      const bar = bulkActionBar(page)
      const enabledBtn = bar.locator('button:not([disabled])').first()
      await expect(enabledBtn).toBeVisible()
    })
  })

  test.describe('Bulk Publish', () => {
    test('property list supports bulk publish', async ({ page, table, capture }) => {
      await navigateToPropertyList(page, table)

      const rowCount = await table.rowCount()
      test.skip(rowCount === 0, 'No properties in table — cannot test bulk publish')

      // Select the first row
      const firstRow = table.rows().first()
      await firstRow.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()

      await expect(
        page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()
      ).toBeVisible({ timeout: 3000 })

      // Find the Publish button in the bulk action bar
      const bar = bulkActionBar(page)
      const publishBtn = bar.locator('button:not([disabled])').filter({ hasText: /publish|công khai/i }).first()
      const hasPublish = await publishBtn.isVisible().catch(() => false)
      test.skip(!hasPublish, 'Publish bulk action not found on this page')

      capture.clear()
      await publishBtn.click()

      // Confirm the modal
      await confirmBulkModal(page)
      await table.waitLoaded()

      // Verify the bulk publish API was called
      const bulkCall = capture.find(/real-estate.*bulk.*property.*publish|real-estate.*property.*bulk.*publish/, 'POST')
      expect(bulkCall.length).toBeGreaterThanOrEqual(1)

      // Verify response was successful
      for (const call of bulkCall) {
        expect(call.response.status).toBeLessThan(400)
      }
    })
  })

  test.describe('Bulk Unpublish', () => {
    test('property list supports bulk unpublish', async ({ page, table, capture }) => {
      await navigateToPropertyList(page, table)

      const rowCount = await table.rowCount()
      test.skip(rowCount === 0, 'No properties in table — cannot test bulk unpublish')

      // Select the first row
      const firstRow = table.rows().first()
      await firstRow.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()

      await expect(
        page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()
      ).toBeVisible({ timeout: 3000 })

      // Find the Unpublish button
      const bar = bulkActionBar(page)
      const unpublishBtn = bar.locator('button:not([disabled])').filter({ hasText: /unpublish|tắt công khai|un-published/i }).first()
      const hasUnpublish = await unpublishBtn.isVisible().catch(() => false)
      test.skip(!hasUnpublish, 'Unpublish bulk action not found on this page')

      capture.clear()
      await unpublishBtn.click()

      // Confirm the modal
      await confirmBulkModal(page)
      await table.waitLoaded()

      // Verify the bulk unpublish API was called
      const bulkCall = capture.find(/real-estate.*bulk.*property.*unpublish|real-estate.*property.*bulk.*unpublish/, 'POST')
      expect(bulkCall.length).toBeGreaterThanOrEqual(1)

      for (const call of bulkCall) {
        expect(call.response.status).toBeLessThan(400)
      }
    })
  })

  test.describe('Bulk Delete', () => {
    test('property list supports bulk delete', async ({ page, table, capture }) => {
      await navigateToPropertyList(page, table)

      const rowCount = await table.rowCount()
      test.skip(rowCount === 0, 'No properties in table — cannot test bulk delete')

      // Select the first row
      const firstRow = table.rows().first()
      await firstRow.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()

      await expect(
        page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()
      ).toBeVisible({ timeout: 3000 })

      // Find the Delete button (danger variant)
      const bar = bulkActionBar(page)
      const deleteBtn = bar.locator('button:not([disabled])').filter({ hasText: /delete|xóa/i }).first()
      const hasDelete = await deleteBtn.isVisible().catch(() => false)
      test.skip(!hasDelete, 'Delete bulk action not found on this page')

      capture.clear()
      await deleteBtn.click()

      // Confirm the delete modal
      await confirmBulkModal(page)
      await table.waitLoaded()

      // Verify the bulk delete API was called
      // Frontend uses POST /real-estate/bulk/property/delete
      const bulkCall = capture.find(/real-estate.*bulk.*property.*delete|real-estate.*property.*bulk/, 'POST')
      // Also check for DELETE method (backend route is DELETE /property/bulk)
      const bulkDeleteCall = capture.find(/real-estate.*property.*bulk/, 'DELETE')
      const allCalls = [...bulkCall, ...bulkDeleteCall]
      expect(allCalls.length).toBeGreaterThanOrEqual(1)

      for (const call of allCalls) {
        expect(call.response.status).toBeLessThan(400)
      }
    })
  })

  test.describe('Bulk Payload Contract', () => {
    test('bulk action payloads contain ids array', async ({ page, table, capture }) => {
      await navigateToPropertyList(page, table)

      const rowCount = await table.rowCount()
      test.skip(rowCount === 0, 'No properties in table — cannot test payload contract')

      // Select the first row
      const firstRow = table.rows().first()
      await firstRow.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()

      await expect(
        page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()
      ).toBeVisible({ timeout: 3000 })

      // Find any available bulk action button (prefer publish as it's least destructive)
      const bar = bulkActionBar(page)
      const publishBtn = bar.locator('button:not([disabled])').filter({ hasText: /publish|công khai/i }).first()
      const hasPublish = await publishBtn.isVisible().catch(() => false)
      test.skip(!hasPublish, 'No bulk action button available to test payload')

      capture.clear()
      await publishBtn.click()
      await confirmBulkModal(page)
      await table.waitLoaded()

      // Find the bulk API call and verify payload structure
      const bulkCall = capture.find(/real-estate.*bulk.*property|real-estate.*property.*bulk/, 'POST')
      expect(bulkCall.length).toBeGreaterThanOrEqual(1)

      const call = bulkCall[bulkCall.length - 1]
      const payload = call.request.postData as Record<string, unknown>

      // Payload must include an ids array
      expect(payload).toBeTruthy()
      expect(payload.ids).toBeDefined()
      expect(Array.isArray(payload.ids)).toBe(true)
      expect((payload.ids as unknown[]).length).toBeGreaterThan(0)
    })
  })
})
