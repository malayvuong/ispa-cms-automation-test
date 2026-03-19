import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Settings Smoke', () => {
  test('settings page loads', async ({ page }) => {
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/setting')
    await WaitHelpers.waitPageReady(page)

    await expect(page.locator('body')).not.toBeEmpty()
    await expect(page.getByRole('heading', { name: 'Sign in into your account' })).not.toBeVisible()

    UiAssert.assertNoErrors(errors)
  })
})
