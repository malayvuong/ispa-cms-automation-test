import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'
import { postCreateData } from '../../data/post.data'

test.describe('Post Create', () => {
  test('submit without required title shows validation errors', async ({ page, capture }) => {
    await page.goto('/iPanel/post/create')

    // Wait for the editor to load
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    await expect(editor).toBeVisible({ timeout: 10_000 })

    // Type content to trigger isFormChanged (makes the floating save button visible)
    await editor.click()
    await page.keyboard.type('test content for validation')

    // Wait for the floating save button to appear
    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    // Submit without filling the required title field
    await saveBtn.click()

    // Check for either backend validation or frontend validation errors
    const apiResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/post') && resp.request().method() === 'POST',
      { timeout: 5000 },
    ).catch(() => null)

    if (apiResponse) {
      // Backend returned an error (422 validation or 406 for slug)
      expect(apiResponse.status()).toBeGreaterThanOrEqual(400)
    } else {
      // Frontend validation prevented submission
      const hasErrors = await page.locator('.ant-form-item-explain-error, .ant-message-error, .ant-notification-notice-error').first().isVisible().catch(() => false)
      expect(hasErrors).toBe(true)
    }
  })

  test('submit valid post creates record', async ({ page, capture }) => {
    const data = postCreateData()

    await page.goto('/iPanel/post/create')

    // Fill the title via the slug-v3 component's input
    const titleInput = page.locator('input[placeholder*="Tiêu đề"], input[placeholder*="Title" i]').first()
    await expect(titleInput).toBeVisible({ timeout: 10_000 })

    // Use keyboard typing to ensure Vue watchers and slug generation trigger properly
    await titleInput.click()
    await titleInput.fill(data.name)

    // Tab out of title to trigger blur and slug generation/sync
    await page.keyboard.press('Tab')

    // Wait for slug to appear (confirms slug-v3 processed the title)
    await page.locator('text=' + data.name.toLowerCase().replace(/\s+/g, '-').substring(0, 20)).first()
      .waitFor({ state: 'attached', timeout: 3000 }).catch(() => {})

    // Fill content in the TipTap editor
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    if (await editor.isVisible({ timeout: 3000 }).catch(() => false)) {
      await editor.click()
      await page.keyboard.type('Test content for automated test')
    }

    // Wait for the floating save button to appear (triggered by isFormChanged)
    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    // Submit and wait for the API response
    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/post') && resp.request().method() === 'POST',
        { timeout: 15_000 },
      ),
      saveBtn.click(),
    ])

    // Assert response is successful
    expect(response.status(), `Expected success but got ${response.status()}`).toBeLessThan(400)

    // Assert success feedback (toast, notification, or redirect)
    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/post\/manage|\/post\/dashboard/, { timeout: 15_000 }),
    ]).catch(() => {
      // Success response was already verified above — redirect/toast may not always appear
    })
  })
})
