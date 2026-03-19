import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Contact Smoke', () => {
  const pages = [
    { name: 'Contact List', path: '/iPanel/contact/manage' },
    { name: 'Email Inbox', path: '/iPanel/email/inbox' },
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
