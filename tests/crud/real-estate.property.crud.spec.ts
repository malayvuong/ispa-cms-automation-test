import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'
import { rePropertyCreateData } from '../../data/real-estate.data'

test.describe('Real Estate Property CRUD', () => {
  test('property list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/real-estate/property')
    await table.waitLoaded()

    const listCall = capture.last(/\/real-estate\/property/, 'GET')
    expect(listCall).toBeDefined()
  })

  test('create property with valid data', async ({ page, capture }) => {
    const data = rePropertyCreateData()

    await page.goto('/iPanel/real-estate/property/create')

    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })
    await nameInput.fill(data.name)
    await page.keyboard.press('Tab')

    // Fill content in editor if visible
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    if (await editor.isVisible({ timeout: 3000 }).catch(() => false)) {
      await editor.click()
      await page.keyboard.type('Test property content for automation')
    }

    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/real-estate/property') && resp.request().method() === 'POST',
      ),
      saveBtn.click(),
    ])

    expect(response.status(), `Expected success but got ${response.status()}`).toBeLessThan(400)

    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/real-estate\/property/, { timeout: 10_000 }),
    ])
  })

  test('delete property removes row', async ({ page, table, factory, capture }) => {
    const property = await factory.createReProperty()
    expect(property.response.status, 'DataFactory.createReProperty() failed').toBe('success')

    await page.goto('/iPanel/real-estate/property')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(property.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(property.name)

    capture.clear()
    await table.clickRowDelete(property.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/real-estate\/property/, 'DELETE') || capture.last(/\/real-estate\/property.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(property.name)
  })
})
