import { Page, expect } from '@playwright/test'

/**
 * Login page interactions.
 */
export class LoginScreen {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/iPanel/auth/sign-in')
    await this.page.waitForLoadState('domcontentloaded')
  }

  async fillEmail(email: string) {
    const input = this.page.locator('input[type="text"], input[type="email"], input[placeholder*="email" i], input[placeholder*="tài khoản" i]').first()
    await expect(input).toBeVisible({ timeout: 15_000 })
    await input.fill(email)
  }

  async fillPassword(password: string) {
    const input = this.page.locator('input[type="password"]').first()
    await expect(input).toBeVisible({ timeout: 10_000 })
    await input.fill(password)
  }

  async submit() {
    await this.page.locator('button[type="submit"]').first().click()
  }

  async login(email: string, password: string) {
    await this.goto()
    await this.fillEmail(email)
    await this.fillPassword(password)
    await this.submit()
    // Wait for SPA to process login — use domcontentloaded instead of networkidle
    await this.page.waitForURL('**/iPanel/**', { timeout: 15_000 }).catch(() => {})
    await this.page.waitForLoadState('domcontentloaded')
  }

  async assertOnLoginPage() {
    await expect(this.page).toHaveURL(/sign-in/)
  }
}
