import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('User Smoke', () => {
  test('user list page loads', async ({ page }) => {
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/user/manage')
    await WaitHelpers.waitTableLoaded(page)

    // Page loaded successfully (table visible = API was called)
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible()

    UiAssert.assertNoErrors(errors)
  })

  test('user create page loads', async ({ page }) => {
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/user/create')
    await WaitHelpers.waitFormReady(page)

    await expect(page.locator('.ant-form, form').first()).toBeVisible()

    UiAssert.assertNoErrors(errors)
  })
})
