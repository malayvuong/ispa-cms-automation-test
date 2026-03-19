import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Category Smoke', () => {
  test('category list page loads', async ({ page }) => {
    const errors = UiAssert.startCollectingErrors(page)

    // Category manage is nested under Posts: /iPanel/post/category
    await page.goto('/iPanel/post/category')
    await WaitHelpers.waitPageReady(page)

    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Sign in into your account' })).not.toBeVisible()

    UiAssert.assertNoErrors(errors)
  })
})
