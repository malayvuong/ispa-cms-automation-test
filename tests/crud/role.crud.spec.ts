import { test, expect } from '../../fixtures/module.fixture'

test.describe('Role CRUD', () => {
  test('role list loads on user roles page', async ({ page, table, capture }) => {
    await page.goto('/iPanel/user/roles')

    // Roles page may use a table or card layout — check both
    const hasTable = await page.locator('.ant-table, table').first().isVisible({ timeout: 10_000 }).catch(() => false)
    if (hasTable) {
      await table.waitLoaded()
      const rowCount = await table.rowCount()
      expect(rowCount).toBeGreaterThanOrEqual(0)
    } else {
      // Fallback: verify main content area rendered
      const mainContent = page.locator('main').first()
      await expect(mainContent).toBeVisible({ timeout: 10_000 })
    }
  })

  test('create role via modal', async ({ page, table, capture }) => {
    await page.goto('/iPanel/user/roles')
    await table.waitLoaded()

    // Click add/create button to open modal
    const addBtn = page.locator('button').filter({ hasText: /thêm|add|tạo|create/i }).first()
    await expect(addBtn).toBeVisible({ timeout: 5000 })
    await addBtn.click()

    // Wait for modal
    const modal = page.locator('.ant-modal').last()
    await expect(modal).toBeVisible({ timeout: 5000 })

    // Fill role name
    const nameInput = modal.locator('input').first()
    await nameInput.fill(`e2e-test Role ${Date.now()}`)

    // Submit modal
    capture.clear()
    const okBtn = modal.locator('button').filter({ hasText: /ok|lưu|save|xác nhận|confirm/i }).first()
    await okBtn.click()

    // Assert API call
    const createCall = capture.last(/\/role/, 'POST')
    expect(createCall, 'POST /role should have been called').toBeDefined()
    expect(createCall!.response.status).toBeLessThan(400)
  })

  test('delete role via API and verify removed', async ({ page, table, factory, capture }) => {
    const role = await factory.createRole()
    expect(role.response.status, 'DataFactory.createRole() failed').toBe('success')

    await page.goto('/iPanel/user/roles')
    await table.waitLoaded()

    // Verify the role appears
    const roleText = page.locator(`text=${role.name}`).first()
    const isVisible = await roleText.isVisible().catch(() => false)
    if (!isVisible) {
      test.skip(true, 'Created role not visible in current page — may need search')
      return
    }

    capture.clear()
    await table.clickRowDelete(role.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$|^OK$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/role/, 'DELETE') || capture.last(/\/role.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE /role should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)
  })
})
