import { test, expect } from '../../fixtures/module.fixture'
import { ResponseContract } from '../../helpers/response-contract'
import { UiAssert } from '../../helpers/ui-assert'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { brandCreateData, brandUpdateData } from '../../data/brand.data'

test.describe('Brand CRUD', () => {
  test('brand list loads', async ({ page }) => {
    await page.goto('/iPanel/product/brand/manage')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('create brand with valid data', async ({ page, capture }) => {
    const data = brandCreateData()

    await page.goto('/iPanel/product/brand/create')

    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })
    await nameInput.fill(data.name)
    await page.keyboard.press('Tab')

    // Fill year founded if visible
    const yearInput = page.locator('input[placeholder*="năm" i], input[placeholder*="year" i]').first()
    if (await yearInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await yearInput.fill(data.year_founded)
    }

    // Fill content/history in editor if visible
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    if (await editor.isVisible({ timeout: 3000 }).catch(() => false)) {
      await editor.click()
      await page.keyboard.type('Test brand history for automation')
    }

    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/brand') && resp.request().method() === 'POST',
      ),
      saveBtn.click(),
    ])

    expect(response.status(), `Expected success but got ${response.status()}`).toBeLessThan(400)

    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/brand\/manage|\/brand/, { timeout: 10_000 }),
    ])
  })

  test('delete brand removes row', async ({ page, table, factory, capture }) => {
    const brand = await factory.createBrand()
    expect(brand.response.status, 'DataFactory.createBrand() failed').toBe('success')

    await page.goto('/iPanel/product/brand/manage')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(brand.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(brand.name)

    capture.clear()
    await table.clickRowDelete(brand.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/brand/, 'DELETE') || capture.last(/\/brand.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE /brand should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(brand.name)
  })
})
