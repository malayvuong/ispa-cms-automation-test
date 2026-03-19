import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { categoryCreateData } from '../../data/category.data'

// Category manage page is nested under Posts: /iPanel/post/category
const CATEGORY_URL = '/iPanel/post/category'

test.describe('Category CRUD', () => {
  test('category list loads with data', async ({ page, capture }) => {
    await page.goto(CATEGORY_URL)
    await WaitHelpers.waitPageReady(page)

    const tableEl = page.locator('.ant-table-wrapper').first()
    await expect(tableEl).toBeVisible({ timeout: 15_000 })

    const listCall = capture.last(/\/category/, 'GET')
    expect(listCall, 'GET /category should have been called').toBeDefined()
    expect(listCall!.response.status).toBeLessThan(400)
  })

  test('create category opens drawer with slug-v3 form', async ({ page, capture }) => {
    await page.goto(CATEGORY_URL)
    await WaitHelpers.waitPageReady(page)

    // Click the create button
    const createBtn = page.locator('button, [role="button"]').filter({ hasText: /create|thêm|tạo/i }).first()
    await expect(createBtn).toBeVisible({ timeout: 5000 })
    await createBtn.click()

    // Wait for the drawer to open
    const drawer = page.locator('.ant-drawer')
    await expect(drawer).toBeVisible({ timeout: 5000 })

    // Verify the form is present
    const form = drawer.locator('.ant-form, form, #category-form').first()
    await expect(form).toBeVisible()

    // Fill category name via slug-v3 component
    const data = categoryCreateData()
    const nameInput = drawer.locator('input[placeholder*="Title" i], input[placeholder*="Tiêu đề"]').first()
    await expect(nameInput).toBeVisible({ timeout: 5000 })
    await nameInput.click()
    await page.keyboard.type(data.name)

    // slug-v3's @change triggers a debounced POST /slug/check-slug to generate the slug
    await page.keyboard.press('Tab')
    const slugResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/slug/check-slug') && resp.request().method() === 'POST',
      { timeout: 10_000 },
    )

    // Assert slug check was called and returned successfully
    expect(slugResponse.status()).toBeLessThan(400)

    // Verify slug was generated in the slug input
    const slugInput = drawer.locator('input[placeholder*="Slug" i], input[placeholder*="slug"]').first()
    await expect(slugInput).toBeVisible({ timeout: 2000 })
    const slugValue = await slugInput.inputValue()
    expect(slugValue.length, 'Slug should be auto-generated').toBeGreaterThan(0)

    // Verify save button exists
    const saveBtn = drawer.locator('button').filter({ hasText: /save|create|lưu|tạo/i }).last()
    await expect(saveBtn).toBeVisible()

    // Close the drawer (cancel)
    const cancelBtn = drawer.locator('button').filter({ hasText: /cancel|hủy/i }).first()
    if (await cancelBtn.isVisible().catch(() => false)) {
      await cancelBtn.click()
    }
  })

  test('edit category via drawer form', async ({ page, capture }) => {
    await page.goto(CATEGORY_URL)
    await WaitHelpers.waitPageReady(page)
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible({ timeout: 15_000 })

    // Use an existing category (first row)
    const firstRow = page.locator('.ant-table-row').first()
    await expect(firstRow).toBeVisible({ timeout: 5000 })

    // Click the category name (cyan-colored span role="button") or the edit icon
    const categoryName = firstRow.locator('.text-cyan-500[role="button"], span.text-cyan-500').first()
    if (await categoryName.isVisible().catch(() => false)) {
      await categoryName.click()
    } else {
      // Fallback: click the blue edit icon in the action cell
      const editIcon = firstRow.locator('.text-blue-500[role="button"], .text-blue-500').first()
      await editIcon.click()
    }

    // Wait for drawer to open with edit form
    const drawer = page.locator('.ant-drawer')
    await expect(drawer).toBeVisible({ timeout: 5000 })

    // The name input should be populated
    const nameInput = drawer.locator('input[placeholder*="Title" i], input[placeholder*="Tiêu đề"]').first()
    await expect(nameInput).toBeVisible()
    const currentName = await nameInput.inputValue()
    expect(currentName.length, 'Name input should be pre-filled for edit').toBeGreaterThan(0)

    // Assert that the edit API was called (GET /category/{id})
    const editCall = capture.find(/\/category\/\d+/, 'GET')
    expect(editCall.length, 'GET /category/{id} should have been called').toBeGreaterThan(0)

    // Close the drawer
    const cancelBtn = drawer.locator('button').filter({ hasText: /cancel|hủy/i }).first()
    if (await cancelBtn.isVisible().catch(() => false)) {
      await cancelBtn.click()
    }
  })

  test('delete category triggers popconfirm', async ({ page }) => {
    await page.goto(CATEGORY_URL)
    await WaitHelpers.waitPageReady(page)
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible({ timeout: 15_000 })

    // Click the delete icon on a row to trigger popconfirm
    const lastRow = page.locator('.ant-table-row').last()
    const deleteIcon = lastRow.locator('.text-rose-500').first()
    await expect(deleteIcon).toBeVisible({ timeout: 5000 })
    await deleteIcon.click()

    // Popconfirm should be visible
    const popconfirm = page.locator('.ant-popover, .ant-popconfirm').first()
    await expect(popconfirm).toBeVisible({ timeout: 5000 })

    // Verify cancel and confirm buttons exist
    const cancelBtn = popconfirm.locator('button').filter({ hasText: /cancel|hủy/i }).first()
    expect(await cancelBtn.isVisible()).toBe(true)

    // Cancel to avoid deleting real data
    await cancelBtn.click()
    await expect(popconfirm).not.toBeVisible({ timeout: 3000 })
  })
})
