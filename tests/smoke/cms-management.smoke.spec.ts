import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('CMS Management Smoke', () => {
  const pages = [
    { name: 'Dashboard', path: '/iPanel/cms-management' },
    { name: 'Domains', path: '/iPanel/cms-management/domains' },
    { name: 'Customers', path: '/iPanel/cms-management/customers' },
    { name: 'Payments', path: '/iPanel/cms-management/payments' },
    { name: 'Settings', path: '/iPanel/cms-management/settings' },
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
