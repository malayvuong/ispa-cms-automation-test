import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Education Instructor CRUD', () => {
  test('instructor list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/education/instructors')
    await table.waitLoaded()

    const listCall = capture.last(/\/education\/instructors/, 'GET')
    expect(listCall).toBeDefined()
  })

  test('create instructor via API and verify in list', async ({ page, table, factory }) => {
    const instructor = await factory.createEduInstructor()
    expect(instructor.response.status, 'DataFactory.createEduInstructor() failed').toBe('success')

    await page.goto('/iPanel/education/instructors')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(instructor.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(instructor.name)
  })

  test('delete instructor removes row', async ({ page, table, factory, capture }) => {
    const instructor = await factory.createEduInstructor()
    expect(instructor.response.status, 'DataFactory.createEduInstructor() failed').toBe('success')

    await page.goto('/iPanel/education/instructors')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(instructor.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(instructor.name)

    capture.clear()
    await table.clickRowDelete(instructor.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/education\/instructors/, 'DELETE') || capture.last(/\/education\/instructors.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(instructor.name)
  })
})
