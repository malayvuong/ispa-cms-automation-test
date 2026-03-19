import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'
import { postUpdateData } from '../../data/post.data'

test.describe('Post Edit', () => {
  test('edit page hydrates correct record', async ({ page, form, factory, capture }) => {
    // Seed a post via API
    const post = await factory.createPost()

    expect(post.uuid, 'DataFactory.createPost() failed — backend or auth may be broken').toBeTruthy()

    await page.goto(`/iPanel/post/update/${post.uuid}`)
    await form.waitReady()

    // Assert the form is populated (title input should contain our test prefix)
    const titleInput = page.locator('input[placeholder*="Tiêu đề"], input[placeholder*="title" i]').first()
    const titleValue = await titleInput.inputValue()
    expect(titleValue).toContain('e2e-test')
  })

  test('update post saves changes', async ({ page, form, factory, capture }) => {
    const post = await factory.createPost()

    expect(post.uuid, 'DataFactory.createPost() failed — backend or auth may be broken').toBeTruthy()

    await page.goto(`/iPanel/post/update/${post.uuid}`)
    await form.waitReady()

    // Change the title
    const updateData = postUpdateData()
    const titleInput = page.locator('input[placeholder*="Tiêu đề"], input[placeholder*="title" i]').first()
    await titleInput.fill(updateData.name)

    // Tab out to trigger slug sync
    await page.keyboard.press('Tab')

    // Ensure content exists — the i-contents component uses blocks.
    // Click "Thêm văn bản" (Add text) to create a content block, then type into it.
    const addTextBtn = page.locator('button').filter({ hasText: /Thêm văn bản|Add text/i }).first()
    await addTextBtn.scrollIntoViewIfNeeded()
    await addTextBtn.click()

    // Wait for the TipTap editor to appear
    const newEditor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    await expect(newEditor).toBeVisible({ timeout: 5000 })
    await newEditor.click()
    await page.keyboard.type('Updated content for test')

    // Wait for the floating save button to appear (triggered by form change)
    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    // Small wait for slug-v3 reactive sync to complete
    await page.waitForTimeout(500)

    // Submit and wait for the API response
    const [updateResponse] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/post') && ['PUT', 'POST'].includes(resp.request().method()),
      ),
      saveBtn.click(),
    ])

    // Assert response is successful
    expect(updateResponse.status(), `Expected success but got ${updateResponse.status()}`).toBeLessThan(400)

    // Assert success feedback
    await Promise.race([
      UiAssert.assertSuccessToast(page),
      page.waitForURL(/\/post\/manage|\/post\/dasbhoard/, { timeout: 10_000 }),
    ])
  })
})
