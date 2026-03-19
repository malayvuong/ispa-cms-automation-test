import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'
import { productUpdateData } from '../../data/product.data'

test.describe('Product Edit', () => {
  test('edit page loads with existing product data', async ({ page, table, factory, capture }) => {
    const product = await factory.createProduct()
    expect(product.response.status, 'DataFactory.createProduct() failed').toBe('success')

    await page.goto('/iPanel/product/manage')
    await table.waitLoaded()

    // Search for the created product
    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i]').first()
    await searchInput.fill(product.name)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    // Click edit on the row
    await table.clickRowEdit(product.name)

    // Verify the edit page loaded with product data
    await page.waitForURL(/\/product\/update\//, { timeout: 10_000 })

    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })
    const currentName = await nameInput.inputValue()
    expect(currentName).toContain('e2e-test')
  })

  test('update product saves changes', async ({ page, factory, capture }) => {
    const product = await factory.createProduct()
    expect(product.response.status, 'DataFactory.createProduct() failed').toBe('success')
    expect(product.uuid, 'Product must have a uuid').toBeTruthy()

    await page.goto(`/iPanel/product/update/${product.uuid}`)

    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })

    const updateData = productUpdateData()
    await nameInput.fill(updateData.name)
    await page.keyboard.press('Tab')

    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/product') && resp.request().method() === 'PUT',
      ),
      saveBtn.click(),
    ])

    expect(response.status(), `Expected success but got ${response.status()}`).toBeLessThan(400)

    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/product\/manage/, { timeout: 10_000 }),
    ])
  })
})
