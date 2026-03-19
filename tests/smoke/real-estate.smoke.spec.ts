import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Real Estate Smoke', () => {
  const pages = [
    { name: 'Project List', path: '/iPanel/real-estate/manage' },
    { name: 'Project Create', path: '/iPanel/real-estate/create' },
    { name: 'Property List', path: '/iPanel/real-estate/property' },
    { name: 'Investor List', path: '/iPanel/real-estate/investor' },
    { name: 'RE Dashboard', path: '/iPanel/real-estate/dashboard' },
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
