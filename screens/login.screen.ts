import { Page, expect } from '@playwright/test'

/**
 * Login page interactions.
 */
export class LoginScreen {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/iPanel/auth/sign-in')
    await this.page.waitForLoadState('networkidle')
  }

  async fillEmail(email: string) {
    await this.page.locator('input[type="text"], input[type="email"]').first().fill(email)
  }

  async fillPassword(password: string) {
    await this.page.locator('input[type="password"]').first().fill(password)
  }

  async submit() {
    await this.page.locator('button[type="submit"]').first().click()
  }

  async login(email: string, password: string) {
    await this.goto()
    await this.fillEmail(email)
    await this.fillPassword(password)
    await this.submit()
    await this.page.waitForURL('**/iPanel/**', { timeout: 15_000 })
    await expect(this.page).not.toHaveURL(/sign-in/)
  }

  async assertOnLoginPage() {
    await expect(this.page).toHaveURL(/sign-in/)
  }
}
