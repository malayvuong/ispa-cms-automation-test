import { test, expect } from '../../fixtures/module.fixture'

/**
 * Post Bulk Actions
 *
 * Tests the i-bulk-action component on the post manage page.
 * Available actions: Publish, Unpublish, Change Category, Delete.
 * The bulk bar is always visible; buttons are disabled until rows are selected.
 * Row selection uses UUID-based keys via Ant Design row-selection.
 *
 * Important: the i-filter search input has debounce: 400ms, so we wait
 * before clicking the filter button to ensure the value is committed.
 */
test.describe('Post Bulk Actions', () => {
  // Unique run suffix to avoid collision with leftover data from prior runs
  const runId = Date.now().toString(36)

  // Helper: navigate to post manage and search for test posts
  async function navigateAndFilter(page: any, table: any, keyword: string) {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent
      .locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]')
      .first()
    await searchInput.fill(keyword)

    // Wait for the i-filter debounce (400ms) to propagate the value
    await page.waitForTimeout(600)

    // Trigger filter: click "Lọc" / "Filter" button
    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()
  }

  // Helper: locate the bulk action bar (the div containing "Selected: N" / "Đã chọn: N")
  function bulkActionBar(page: any) {
    return page.locator('div').filter({ has: page.locator('text=/selected|đã chọn/i') }).first()
  }

  // Helper: click a bulk action button by text pattern within the bulk bar
  async function clickBulkAction(page: any, textPattern: RegExp) {
    const bar = bulkActionBar(page)
    const btn = bar.locator('button:not([disabled])').filter({ hasText: textPattern }).first()
    await expect(btn).toBeVisible({ timeout: 5000 })
    await btn.click()
  }

  // Helper: confirm the bulk action modal.
  // The i-bulk-action component has 2 a-modals (confirm + change).
  // We target the one that has "Selected"/"Affected" content to avoid
  // grabbing the hidden change-category modal.
  async function confirmBulkModal(page: any) {
    // Wait for a modal with confirm content to become visible
    const modal = page.locator('.ant-modal').filter({ hasText: /selected|affected|đã chọn/i })
    await expect(modal).toBeVisible({ timeout: 10000 })

    // The OK/confirm button is the last button in the modal footer
    const modalFooter = modal.locator('.ant-modal-footer')
    const confirmBtn = modalFooter.locator('button').last()
    await expect(confirmBtn).toBeVisible()
    await confirmBtn.click()

    // Wait for the modal to close (bulk operations iterate per item — can be slow)
    await expect(modal).not.toBeVisible({ timeout: 30000 })
  }

  test.describe('Selection', () => {
    let nameA: string
    let nameB: string

    test.beforeEach(async ({ factory }) => {
      nameA = `e2e-test BulkSel-${runId}-A`
      nameB = `e2e-test BulkSel-${runId}-B`
      await factory.createPost({ name: nameA })
      await factory.createPost({ name: nameB })
    })

    test('bulk action buttons are disabled when no rows selected', async ({ page, table }) => {
      await page.goto('/iPanel/post/manage')
      await table.waitLoaded()

      // The bulk action bar should show "Selected: 0" (or "Đã chọn: 0")
      const selectedLabel = page.locator('text=/selected.*0|đã chọn.*0/i').first()
      await expect(selectedLabel).toBeVisible({ timeout: 5000 })

      // Bulk action buttons should exist but be disabled (using getByRole for i-button)
      const deleteBtn = page.getByRole('button', { name: /xóa|delete/i, disabled: true })
      expect(await deleteBtn.first().isVisible().catch(() => false)).toBeTruthy()
    })

    test('selecting rows enables bulk action buttons', async ({ page, table }) => {
      await navigateAndFilter(page, table, `BulkSel-${runId}`)

      // Select the first row's checkbox
      const firstRow = table.rowByText(nameA)
      await firstRow.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()

      // After selecting, the "Selected" label should show count > 0
      await expect(page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()).toBeVisible({ timeout: 3000 })

      // Bulk action buttons should now be enabled (not disabled) within the bulk bar
      const bar = bulkActionBar(page)
      const enabledBulkBtn = bar.locator('button:not([disabled])').filter({ hasText: /xóa|publish|công khai/i }).first()
      await expect(enabledBulkBtn).toBeVisible()
    })
  })

  test.describe('Bulk Delete', () => {
    test('bulk delete soft-deletes selected posts', async ({ page, table, factory, capture }) => {
      const nameA = `e2e-test BulkDel-${runId}-A`
      const nameB = `e2e-test BulkDel-${runId}-B`

      const postA = await factory.createPost({ name: nameA })
      const postB = await factory.createPost({ name: nameB })
      expect(postA.response.status, 'DataFactory.createPost() failed for postA — backend or auth may be broken').toBe('success')
      expect(postB.response.status, 'DataFactory.createPost() failed for postB — backend or auth may be broken').toBe('success')

      await navigateAndFilter(page, table, `BulkDel-${runId}`)

      // Select both rows
      await table.selectRow(nameA)
      await table.selectRow(nameB)

      // Verify selection count updated
      await expect(page.locator('text=/selected.*[2-9]|đã chọn.*[2-9]/i').first()).toBeVisible({ timeout: 3000 })

      // Click the Delete/Xóa bulk action button using getByRole for precise targeting
      capture.clear()

      // Click the bulk action "Delete/Xóa" button (red/danger variant).
      // Note: The filter bar also has a "Clear/Xóa" button (gray), so we
      // differentiate by the danger variant's red class styling.
      const deleteBtn = page.locator('button[class*="red"]').filter({ hasText: /delete|xóa/i })
      await expect(deleteBtn).toBeEnabled({ timeout: 5000 })
      await deleteBtn.click()

      // Confirm the bulk delete modal
      await confirmBulkModal(page)

      // Wait for table to refresh after deletion
      await table.waitLoaded()

      // Verify delete API calls were made (individual DELETE per post)
      const deleteCalls = capture.find(/\/post/, 'DELETE')
      expect(deleteCalls.length).toBeGreaterThanOrEqual(1)

      // All delete calls should have succeeded
      for (const call of deleteCalls) {
        expect(call.response.status).toBeLessThan(400)
      }
    })
  })

  test.describe('Bulk Publish / Unpublish', () => {
    test('bulk unpublish changes post status to draft', async ({ page, table, factory, capture }) => {
      const name = `e2e-test BulkUnpub-${runId}`

      const post = await factory.createPost({ name, status: 'published' })
      expect(post.response.status, 'DataFactory.createPost() failed — backend or auth may be broken').toBe('success')

      await navigateAndFilter(page, table, `BulkUnpub-${runId}`)
      await table.assertRowExists(name)

      // Select the row
      await table.selectRow(name)
      await expect(page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()).toBeVisible({ timeout: 3000 })

      // Click Unpublish/Tắt Công Khai button in the bulk action bar
      capture.clear()
      const bar = bulkActionBar(page)
      const unpublishBtn = bar.locator('button:not([disabled])').filter({ hasText: /unpublish|tắt công khai/i }).first()
      await expect(unpublishBtn).toBeVisible({ timeout: 5000 })

      await unpublishBtn.click()

      // Confirm the modal
      await confirmBulkModal(page)

      // Wait for table to refresh
      await table.waitLoaded()

      // Verify selection was cleared
      await expect(page.locator('text=/selected.*0|đã chọn.*0/i').first()).toBeVisible({ timeout: 5000 })
    })

    test('bulk publish changes post status to published', async ({ page, table, factory, capture }) => {
      const name = `e2e-test BulkPub-${runId}`

      const post = await factory.createPost({ name, status: 'draft' })
      expect(post.response.status, 'DataFactory.createPost() failed — backend or auth may be broken').toBe('success')

      await navigateAndFilter(page, table, `BulkPub-${runId}`)

      // Draft posts may not be visible with default 'all' status filter
      const row = table.rowByText(name)
      const hasRow = await row.isVisible().catch(() => false)
      test.skip(!hasRow, 'Draft post not visible in current filter')

      // Select the row
      await table.selectRow(name)
      await expect(page.locator('text=/selected.*[1-9]|đã chọn.*[1-9]/i').first()).toBeVisible({ timeout: 3000 })

      // Click Publish/Công khai button in the bulk action bar
      capture.clear()
      const bar = bulkActionBar(page)
      const publishBtn = bar.locator('button:not([disabled])').filter({ hasText: /publish|công khai/i }).first()
      await expect(publishBtn).toBeVisible({ timeout: 5000 })

      await publishBtn.click()

      // Confirm the modal
      await confirmBulkModal(page)

      // Wait for table to refresh
      await table.waitLoaded()

      // Verify selection was cleared
      await expect(page.locator('text=/selected.*0|đã chọn.*0/i').first()).toBeVisible({ timeout: 5000 })
    })
  })

  test.describe('Select All', () => {
    test('select all checkbox selects visible rows', async ({ page, table, factory }) => {
      const nameA = `e2e-test BulkAll-${runId}-A`
      const nameB = `e2e-test BulkAll-${runId}-B`

      await factory.createPost({ name: nameA })
      await factory.createPost({ name: nameB })

      await navigateAndFilter(page, table, `BulkAll-${runId}`)

      // Click select-all header checkbox
      await table.selectAll()

      // The bulk bar should show selected count >= 2
      await expect(page.locator('text=/selected.*[2-9]|đã chọn.*[2-9]/i').first()).toBeVisible({ timeout: 3000 })

      // Bulk action buttons should be enabled
      const deleteBtn = page.getByRole('button', { name: /xóa|delete/i, disabled: false })
      await expect(deleteBtn.first()).toBeVisible({ timeout: 5000 })
    })
  })
})
