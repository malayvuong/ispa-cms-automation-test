import { test, expect } from '../../fixtures/module.fixture'

test.describe('Contact CRUD', () => {
  test('contact list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/contact/manage')
    await table.waitLoaded()

    const listCall = capture.last(/\/contact/, 'GET')
    expect(listCall).toBeDefined()
  })

  test('search filters contacts', async ({ page, table, capture }) => {
    await page.goto('/iPanel/contact/manage')
    await table.waitLoaded()

    capture.clear()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill('test')

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    const searchCall = capture.last(/\/contact/, 'GET')
    expect(searchCall, 'Search should trigger a GET request').toBeDefined()
  })

  test('create contact via API and verify in list', async ({ page, table, factory }) => {
    const contact = await factory.createContact()
    expect(contact.response.status, 'DataFactory.createContact() failed').toBe('success')

    await page.goto('/iPanel/contact/manage')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(contact.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(contact.name)
  })

  test('delete contact removes row', async ({ page, table, factory, capture }) => {
    const contact = await factory.createContact()
    expect(contact.response.status, 'DataFactory.createContact() failed').toBe('success')

    await page.goto('/iPanel/contact/manage')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(contact.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(contact.name)

    capture.clear()
    await table.clickRowDelete(contact.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/contact/, 'DELETE') || capture.last(/\/contact.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE /contact should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(contact.name)
  })
})
