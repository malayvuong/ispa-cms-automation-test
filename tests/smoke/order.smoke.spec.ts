import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Order Smoke', () => {
  const pages = [
    { name: 'Order List', path: '/iPanel/order/manage' },
    { name: 'Order Create', path: '/iPanel/order/create' },
    { name: 'Order Dashboard', path: '/iPanel/order/dashboard' },
  ]

  for (const { name, path } of pages) {
    test(`${name} loads`, async ({ page }) => {
      const errors = UiAssert.startCollectingErrors(page)

      await page.goto(path)
      await WaitHelpers.waitPageReady(page)

      await expect(page).not.toHaveURL(/sign-in/)
      await expect(page.locator('body')).not.toBeEmpty()

      UiAssert.assertNoErrors(errors)
    })
  }
})
