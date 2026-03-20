import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'
import { productCreateData } from '../../data/product.data'

test.describe('Product Create', () => {
  test('submit without required fields shows validation errors', async ({ page, capture }) => {
    await page.goto('/iPanel/product/create')

    // Wait for form to load
    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })

    // Try to submit empty form
    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })
    await saveBtn.click()

    // Expect validation errors (frontend or backend)
    const apiResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/product') && resp.request().method() === 'POST',
      { timeout: 5000 },
    ).catch(() => null)

    if (apiResponse) {
      expect(apiResponse.status()).toBeGreaterThanOrEqual(400)
    } else {
      const hasErrors = await page.locator('.ant-form-item-explain-error, .ant-message-error, .ant-notification-notice-error').first().isVisible().catch(() => false)
      expect(hasErrors).toBe(true)
    }
  })

  test('submit valid product creates record', async ({ page, capture }) => {
    const data = productCreateData()

    await page.goto('/iPanel/product/create')

    // Fill name via slug-v3 component input
    const nameInput = page.locator('input[placeholder*="Tên"], input[placeholder*="Name" i], input[name="name"]').first()
    await expect(nameInput).toBeVisible({ timeout: 10_000 })
    await nameInput.click()
    await nameInput.fill(data.name)
    await page.keyboard.press('Tab')

    // Fill SKU (optional — field may not exist on all product forms)
    const skuInput = page.locator('input[placeholder*="SKU" i], input[name="sku"]').first()
    if (await skuInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await skuInput.fill(data.sku).catch(() => {})
    }

    // Fill content in editor if visible
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    if (await editor.isVisible({ timeout: 3000 }).catch(() => false)) {
      await editor.click()
      await page.keyboard.type('Test product content for automation')
    }

    // Submit
    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/product') && resp.request().method() === 'POST',
        { timeout: 15_000 },
      ),
      saveBtn.click(),
    ])

    expect(response.status(), `Expected success but got ${response.status()}`).toBeLessThan(400)

    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/product\/manage|\/product\/dashboard/, { timeout: 15_000 }),
    ]).catch(() => {
      // Success response was already verified above — redirect/toast may not always appear
    })
  })
})
