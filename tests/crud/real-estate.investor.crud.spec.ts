import { test, expect } from '../../fixtures/module.fixture'

test.describe('Real Estate Investor CRUD', () => {
  test('investor list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/real-estate/investor')
    await table.waitLoaded()

    const listCall = capture.last(/\/real-estate\/investor/, 'GET')
    expect(listCall).toBeDefined()
  })

  test('create investor via API and verify in list', async ({ page, table, factory }) => {
    const investor = await factory.createReInvestor()
    expect(investor.response.status, 'DataFactory.createReInvestor() failed').toBe('success')

    await page.goto('/iPanel/real-estate/investor')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(investor.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(investor.name)
  })

  test('delete investor removes row', async ({ page, table, factory, capture }) => {
    const investor = await factory.createReInvestor()
    expect(investor.response.status, 'DataFactory.createReInvestor() failed').toBe('success')

    await page.goto('/iPanel/real-estate/investor')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(investor.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(investor.name)

    capture.clear()
    await table.clickRowDelete(investor.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/real-estate\/investor/, 'DELETE') || capture.last(/\/real-estate\/investor.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(investor.name)
  })
})
