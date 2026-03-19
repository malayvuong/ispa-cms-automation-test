import { test, expect } from '../../fixtures/module.fixture'

test.describe('Auth Smoke', () => {
  test.describe('unauthenticated', () => {
    test.use({ storageState: { cookies: [], origins: [] } })

    test('login page loads without errors', async ({ page }) => {
      await page.goto('/iPanel/auth/sign-in')
      await page.waitForLoadState('networkidle')

      // Login page should have email and password fields
      await expect(page.locator('input[type="text"], input[type="email"]').first()).toBeVisible()
      await expect(page.locator('input[type="password"]').first()).toBeVisible()
      await expect(page.locator('button[type="submit"]').first()).toBeVisible()
    })

    test('unauthenticated user sees login form', async ({ browser }) => {
      // Create a completely fresh context with no stored auth state
      const context = await browser.newContext()
      const page = await context.newPage()

      await page.goto('/iPanel/')
      await page.waitForLoadState('networkidle')

      // SPA renders sign-in form for unauthenticated users
      // (Vue Router guard renders login component without URL redirect)
      await expect(page.getByRole('heading', { name: 'Sign in into your account' })).toBeVisible()
      await expect(page.locator('input[type="password"]').first()).toBeVisible()

      await context.close()
    })
  })

  test.describe('authenticated', () => {
    test('authenticated user can access dashboard', async ({ page }) => {
      await page.goto('/iPanel/')
      await page.waitForLoadState('networkidle')

      // Should not show login form — dashboard content should be visible
      await expect(page).not.toHaveURL(/sign-in/)
      await expect(page.getByRole('heading', { name: 'Sign in into your account' })).not.toBeVisible()
    })
  })
})
