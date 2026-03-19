import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Product Smoke', () => {
  const pages = [
    { name: 'Product List', path: '/iPanel/product/manage' },
    { name: 'Product Create', path: '/iPanel/product/create' },
    { name: 'Brand List', path: '/iPanel/product/brand' },
    { name: 'Product Dashboard', path: '/iPanel/product/dashboard' },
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
