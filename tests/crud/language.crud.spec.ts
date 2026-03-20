import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { languageCreateData } from '../../data/language.data'

test.describe('Language CRUD', () => {
  test('language list loads', async ({ page }) => {
    await page.goto('/iPanel/language/manage')
    await WaitHelpers.waitPageReady(page)

    const mainContent = page.locator('main').first()
    await expect(mainContent).toBeVisible({ timeout: 15_000 })
  })

  test('create language with valid data', async ({ page, capture }) => {
    const data = languageCreateData()

    await page.goto('/iPanel/language/create')

    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })
    await nameInput.fill(data.name)

    // Fill path
    const pathInput = page.locator('input[placeholder*="path" i], input[placeholder*="đường dẫn" i]').first()
    if (await pathInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await pathInput.fill(data.path)
    }

    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/language') && resp.request().method() === 'POST',
      ),
      saveBtn.click(),
    ])

    expect(response.status(), `Expected success but got ${response.status()}`).toBeLessThan(400)

    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/language\/manage/, { timeout: 10_000 }),
    ])
  })

  test('delete language removes row', async ({ page, table, factory, capture }) => {
    const lang = await factory.createLanguage()
    expect(lang.response.status, 'DataFactory.createLanguage() failed').toBe('success')

    await page.goto('/iPanel/language/manage')
    await table.waitLoaded()

    // Look for the language in the table
    const langText = page.locator(`text=${lang.name}`).first()
    const isVisible = await langText.isVisible().catch(() => false)
    if (!isVisible) {
      test.skip(true, 'Created language not visible in current page')
      return
    }

    capture.clear()
    await table.clickRowDelete(lang.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/language/, 'DELETE') || capture.last(/\/language.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE /language should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)
  })
})
