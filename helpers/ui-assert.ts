import { expect, Page } from '@playwright/test'

/**
 * Common UI state assertions for the admin panel.
 */
export const UiAssert = {
  /**
   * Assert success toast/notification is shown.
   * Ant Design Vue uses .ant-message or .ant-notification for toasts.
   */
  async assertSuccessToast(page: Page, timeout = 5000) {
    await expect(
      page.locator('.ant-message-success, .ant-notification-notice-success').first()
    ).toBeVisible({ timeout })
  },

  /**
   * Assert error toast/notification is shown.
   */
  async assertErrorToast(page: Page, timeout = 5000) {
    await expect(
      page.locator('.ant-message-error, .ant-notification-notice-error').first()
    ).toBeVisible({ timeout })
  },

  /**
   * Assert redirect to expected URL pattern.
   */
  async assertRedirect(page: Page, urlPattern: string | RegExp, timeout = 10_000) {
    const regex = typeof urlPattern === 'string' ? new RegExp(urlPattern) : urlPattern
    await page.waitForURL(regex, { timeout })
  },

  /**
   * Start collecting console errors. Call BEFORE navigation to catch all errors.
   * Returns a mutable array that accumulates errors over the page lifecycle.
   */
  startCollectingErrors(page: Page): string[] {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    return errors
  },

  /**
   * Assert collected console errors are empty (filter noise like favicon 404).
   * Use with startCollectingErrors() — call start BEFORE navigation.
   * Filters out known harmless warnings (Vue warnings, settings format noise).
   */
  assertNoErrors(errors: string[]) {
    const real = errors.filter(
      (e) =>
        !e.includes('favicon') &&
        !e.includes('404') &&
        !e.includes('attribute d:') &&
        !e.includes('Invalid settings format') &&
        !e.startsWith('[Vue warn]')
    )
    expect(real).toEqual([])
  },

  /**
   * Assert a confirmation modal is visible.
   */
  async assertConfirmModal(page: Page) {
    await expect(
      page.locator('.ant-modal-confirm, .ant-modal').first()
    ).toBeVisible()
  },

  /**
   * Click confirm in a modal dialog.
   */
  async confirmModal(page: Page) {
    await page.locator('.ant-modal-confirm-btns .ant-btn-primary, .ant-modal-footer .ant-btn-primary').first().click()
  },

  /**
   * Click cancel in a modal dialog.
   */
  async cancelModal(page: Page) {
    await page.locator('.ant-modal-confirm-btns .ant-btn-default, .ant-modal-footer .ant-btn-default').first().click()
  },
}
