import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Dashboard Smoke', () => {
  test('dashboard loads successfully', async ({ page }) => {
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/')
    await WaitHelpers.waitPageReady(page)

    // Dashboard should have content (not blank)
    await expect(page.locator('body')).not.toBeEmpty()
    // Should not show login form
    await expect(page.getByRole('heading', { name: 'Sign in into your account' })).not.toBeVisible()

    UiAssert.assertNoErrors(errors)
  })

  test('sidebar navigation is visible', async ({ page }) => {
    await page.goto('/iPanel/')
    await WaitHelpers.waitSidebarReady(page)

    await expect(page.locator('.ant-layout-sider, .ant-menu').first()).toBeVisible()
  })
})
