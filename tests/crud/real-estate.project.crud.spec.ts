import { test, expect } from '../../fixtures/module.fixture'
import { ResponseContract } from '../../helpers/response-contract'
import { UiAssert } from '../../helpers/ui-assert'
import { reProjectCreateData } from '../../data/real-estate.data'

test.describe('Real Estate Project CRUD', () => {
  test('project list loads', async ({ page, table, capture }) => {
    await page.goto('/iPanel/real-estate/manage')
    await table.waitLoaded()

    const listCall = capture.last(/\/real-estate\/project/, 'GET')
    expect(listCall).toBeDefined()
    ResponseContract.assertPaginatedList(listCall!)
  })

  test('search filters projects', async ({ page, table, capture }) => {
    await page.goto('/iPanel/real-estate/manage')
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

    const searchCall = capture.last(/\/real-estate\/project/, 'GET')
    expect(searchCall, 'Search should trigger a GET request').toBeDefined()
  })

  test('create project with valid data', async ({ page, capture }) => {
    const data = reProjectCreateData()

    await page.goto('/iPanel/real-estate/create')

    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })
    await nameInput.fill(data.name)
    await page.keyboard.press('Tab')

    // Fill content in editor if visible
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    if (await editor.isVisible({ timeout: 3000 }).catch(() => false)) {
      await editor.click()
      await page.keyboard.type('Test project content for automation')
    }

    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/real-estate/project') && resp.request().method() === 'POST',
      ),
      saveBtn.click(),
    ])

    expect(response.status(), `Expected success but got ${response.status()}`).toBeLessThan(400)

    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/real-estate\/manage/, { timeout: 10_000 }),
    ])
  })

  test('delete project removes row', async ({ page, table, factory, capture }) => {
    const project = await factory.createReProject()
    expect(project.response.status, 'DataFactory.createReProject() failed').toBe('success')

    await page.goto('/iPanel/real-estate/manage')
    await table.waitLoaded()

    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(project.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    await table.assertRowExists(project.name)

    capture.clear()
    await table.clickRowDelete(project.name)

    const confirmDelete = page.locator('button, [role="button"]').filter({ hasText: /^Xóa$|^Delete$/i }).last()
    await expect(confirmDelete).toBeVisible({ timeout: 5000 })
    await confirmDelete.click()

    await table.waitLoaded()

    const deleteCall = capture.last(/\/real-estate\/project/, 'DELETE') || capture.last(/\/real-estate\/project.*destroy/i, 'POST')
    expect(deleteCall, 'DELETE should have been called').toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    await table.assertRowNotExists(project.name)
  })
})
