import { test, expect } from '../../fixtures/module.fixture'
import { ResponseContract } from '../../helpers/response-contract'
import { UiAssert } from '../../helpers/ui-assert'
import { eduSubjectCreateData } from '../../data/education.data'

test.describe('Education Subject CRUD', () => {
  test('subject list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/education/subjects')
    await table.waitLoaded()

    const listCall = capture.last(/\/education\/subjects/, 'GET')
    expect(listCall).toBeDefined()
    ResponseContract.assertPaginatedList(listCall!)
  })

  test('search filters subjects', async ({ page, table, capture }) => {
    await page.goto('/iPanel/education/subjects')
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

    const searchCall = capture.last(/\/education\/subjects/, 'GET')
    expect(searchCall, 'Search should trigger a GET request').toBeDefined()
  })

  test('create subject via API and verify in list', async ({ page, table, factory }) => {
    const subject = await factory.createEduSubject()
    expect(subject.response.status, 'DataFactory.createEduSubject() failed').toBe('success')

    await page.goto('/iPanel/education/subjects')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(subject.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(subject.name)
  })

  test('delete subject removes row', async ({ page, table, factory, capture }) => {
    const subject = await factory.createEduSubject()
    expect(subject.response.status, 'DataFactory.createEduSubject() failed').toBe('success')

    await page.goto('/iPanel/education/subjects')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(subject.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(subject.name)

    capture.clear()
    await table.clickRowDelete(subject.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/education\/subjects/, 'DELETE') || capture.last(/\/education\/subjects.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(subject.name)
  })
})
