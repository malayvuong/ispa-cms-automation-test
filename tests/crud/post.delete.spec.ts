import { test, expect } from '../../fixtures/module.fixture'

test.describe('Post Delete', () => {
  test('delete post removes row from table', async ({ page, table, modal, factory, capture }) => {
    // Seed a post via API
    const post = await factory.createPost()
    const name = post.name

    expect(post.response.status, 'DataFactory.createPost() failed — backend or auth may be broken').toBe('success')

    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    // Use the module's search input to find the seeded post
    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(name)

    // Click Filter button or press Enter
    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    // Verify the seeded post appears
    await table.assertRowExists(name)

    // Click delete on the row (delete icon = rose-colored span with role="button")
    capture.clear()
    await table.clickRowDelete(name)

    // Handle delete confirmation dialog
    // iSPA CMS uses a custom confirm dialog with "Hủy" (Cancel) and "Xóa" (Delete) buttons
    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    // Wait for the table to refresh after deletion
    await table.waitLoaded()

    // Assert the delete API was called (could be DELETE or POST method)
    const deleteCall = capture.last(/\/post/, 'DELETE') || capture.last(/\/post.*destroy|\/post.*delete/i, 'POST')
    expect(deleteCall, 'DELETE /post or POST /post/destroy should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    // Primary assertion: the row should be gone
    await table.assertRowNotExists(name)
  })
})
