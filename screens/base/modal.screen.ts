import { Page, Locator, expect } from '@playwright/test'

/**
 * Shared modal/dialog interactions.
 */
export class ModalScreen {
  constructor(private page: Page) {}

  /**
   * Get the currently visible modal.
   */
  get modal(): Locator {
    return this.page.locator('.ant-modal').first()
  }

  /**
   * Get the confirm modal (used for delete confirmations, etc.)
   */
  get confirmModal(): Locator {
    return this.page.locator('.ant-modal-confirm').first()
  }

  async assertVisible() {
    await expect(this.modal).toBeVisible()
  }

  async assertHidden() {
    await expect(this.page.locator('.ant-modal')).toHaveCount(0)
  }

  /**
   * Click the primary (OK/Confirm) button in any visible modal.
   */
  async confirm() {
    const btn = this.page.locator('.ant-modal .ant-btn-primary, .ant-modal-confirm .ant-btn-primary').first()
    await expect(btn).toBeVisible()
    await btn.click()
  }

  /**
   * Click the cancel button in any visible modal.
   */
  async cancel() {
    const btn = this.page.locator('.ant-modal .ant-btn-default, .ant-modal-confirm .ant-btn-default').first()
    await expect(btn).toBeVisible()
    await btn.click()
  }

  /**
   * Assert the modal contains specific text (e.g., confirmation message with count).
   */
  async assertContainsText(text: string) {
    await expect(this.modal).toContainText(text)
  }
}
