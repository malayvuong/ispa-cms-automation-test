import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Post Smoke', () => {
  test('post list page loads', async ({ page, capture }) => {
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/post/manage')
    await WaitHelpers.waitTableLoaded(page)

    // Table should be visible
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible()

    // API should have been called successfully
    const listCall = capture.last(/\/post/, 'GET')
    expect(listCall).toBeDefined()
    expect(listCall!.response.status).toBeLessThan(400)

    UiAssert.assertNoErrors(errors)
  })

  test('post create page loads', async ({ page }) => {
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/post/create')
    await WaitHelpers.waitFormReady(page)

    await expect(page.locator('.ant-form, form').first()).toBeVisible()

    UiAssert.assertNoErrors(errors)
  })

  test('post edit page loads with seeded data', async ({ page, factory }) => {
    const post = await factory.createPost()
    const uuid = (post.response as any)?.data?.uuid

    if (uuid) {
      await page.goto(`/iPanel/post/update/${uuid}`)
      await WaitHelpers.waitFormReady(page)
      await expect(page.locator('.ant-form, form').first()).toBeVisible()
    }
  })
})
