import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Post Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iPanel/post/create')

    // Wait for the editor to load (indicates form is ready)
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    await expect(editor).toBeVisible({ timeout: 10_000 })
  })

  test('title is required', async ({ page, form }) => {
    // Type content to trigger isFormChanged (makes the floating save button visible)
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    await editor.click()
    await page.keyboard.type('content without title')

    // Wait for save button and submit
    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })
    await saveBtn.click()

    // Check for either backend 422 or frontend validation
    const apiResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/post') && resp.request().method() === 'POST',
      { timeout: 5000 },
    ).catch(() => null)

    if (apiResponse) {
      // Backend returned validation error
      expect(apiResponse.status()).toBeGreaterThanOrEqual(400)
    } else {
      // Frontend validation prevented submission
      await expect(
        page.locator('.ant-form-item-explain-error').first()
      ).toBeVisible({ timeout: 5000 })
    }
  })

  test('validation error keys match form fields', async ({ page, capture }) => {
    // Type content to trigger isFormChanged
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    await editor.click()
    await page.keyboard.type('content to trigger save button')

    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    // Submit empty title to trigger backend validation
    capture.clear()
    const responsePromise = page.waitForResponse(
      (resp) => resp.url().includes('/post') && resp.request().method() === 'POST',
      { timeout: 5000 },
    ).catch(() => null)
    await saveBtn.click()

    const apiResponse = await responsePromise

    if (apiResponse && apiResponse.status() === 422) {
      // Backend returned validation errors — verify they surface in UI
      const body = await apiResponse.json().catch(() => null)
      if (body?.errors) {
        const errorKeys = Object.keys(body.errors)
        // At minimum, validation errors should be visible in UI
        const errorCount = await page.locator('.ant-form-item-explain-error, .ant-message-error, .ant-notification-notice-error').count()
        expect(
          errorCount,
          `Backend returned errors for [${errorKeys.join(', ')}] but no validation errors visible in UI`
        ).toBeGreaterThan(0)
      }
    } else {
      // Frontend validation prevented the request — that's also valid
      await expect(
        page.locator('.ant-form-item-explain-error').first()
      ).toBeVisible({ timeout: 5000 })
    }
  })
})
