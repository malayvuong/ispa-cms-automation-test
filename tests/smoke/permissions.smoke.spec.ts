import { test, expect } from '../../fixtures/module.fixture'
import { LoginScreen } from '../../screens/login.screen'
import { SidebarScreen } from '../../screens/base/sidebar.screen'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Permission Smoke', () => {
  test('unauthenticated user redirected to login', async ({ browser }) => {
    // Fresh context with no auth state
    const context = await browser.newContext()
    const page = await context.newPage()

    await page.goto('/iPanel/user/manage')
    await page.waitForLoadState('domcontentloaded')

    // SPA renders sign-in form or redirects to login for unauthenticated users
    const hasLoginForm = await page.locator('input[type="password"]').first()
      .isVisible({ timeout: 15_000 }).catch(() => false)
    const isOnLoginUrl = page.url().includes('sign-in') || page.url().includes('auth')

    expect(hasLoginForm || isOnLoginUrl, 'Unauthenticated user should see login form or be redirected').toBe(true)

    await context.close()
  })

  test('low-role user cannot see admin-only menu items', async ({ browser }) => {
    const lowRoleEmail = process.env.LOW_ROLE_EMAIL
    const lowRolePassword = process.env.LOW_ROLE_PASSWORD
    test.skip(!lowRoleEmail || !lowRolePassword, 'Low-role credentials not configured')

    const context = await browser.newContext()
    const page = await context.newPage()

    const login = new LoginScreen(page)
    await login.login(lowRoleEmail!, lowRolePassword!)

    const sidebar = new SidebarScreen(page)
    await WaitHelpers.waitPageReady(page)

    // Everyone should see dashboard
    await sidebar.assertMenuVisible('Dashboard')

    // Low-role user should NOT see admin-only items like Settings
    await sidebar.assertMenuHidden('Setting')

    await context.close()
  })

  test('low-role user blocked from restricted route', async ({ browser }) => {
    const lowRoleEmail = process.env.LOW_ROLE_EMAIL
    const lowRolePassword = process.env.LOW_ROLE_PASSWORD
    test.skip(!lowRoleEmail || !lowRolePassword, 'Low-role credentials not configured')

    const context = await browser.newContext()
    const page = await context.newPage()

    const login = new LoginScreen(page)
    await login.login(lowRoleEmail!, lowRolePassword!)

    // Try accessing a restricted route directly
    await page.goto('/iPanel/setting')
    await WaitHelpers.waitPageReady(page)

    // Should either redirect away, show permission error, or render sign-in form
    const hasPermissionError = await page
      .locator('text=/no permission|không có quyền|403/i')
      .isVisible()
      .catch(() => false)
    const redirectedAway = !page.url().includes('/setting')
    const showsLoginForm = await page
      .getByRole('heading', { name: 'Sign in into your account' })
      .isVisible()
      .catch(() => false)

    expect(
      hasPermissionError || redirectedAway || showsLoginForm,
      'Low-role user should be blocked from restricted route'
    ).toBe(true)

    await context.close()
  })
})
