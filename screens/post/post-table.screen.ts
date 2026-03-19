import { Page } from '@playwright/test'
import { TableScreen } from '../base/table.screen'

/**
 * Post-specific table interactions.
 * Handles: quick-edit toggle, status badge filtering, action dropdown menu.
 */
export class PostTableScreen extends TableScreen {
  constructor(page: Page) {
    super(page)
  }

  /**
   * Click edit action — may be in a dropdown "Actions" menu, not a direct button.
   * Overrides base method for post-specific action layout.
   */
  async clickRowEdit(rowText: string) {
    const row = this.rowByText(rowText)
    // Try direct edit link first
    const directLink = row.locator('a[href*="update"]').first()
    if (await directLink.isVisible().catch(() => false)) {
      await directLink.click()
      return
    }
    // Fallback: open dropdown action menu
    await row.locator('.ant-dropdown-trigger, [class*="action"]').first().click()
    await this.page.locator('.ant-dropdown-menu-item').filter({ hasText: /edit|sửa/i }).first().click()
  }

  /**
   * Click delete action — may be in a dropdown menu.
   */
  async clickRowDelete(rowText: string) {
    const row = this.rowByText(rowText)
    // Try direct delete button first
    const directBtn = row.locator('button, .ant-btn-danger').filter({ hasText: /delete|xóa/i }).first()
    if (await directBtn.isVisible().catch(() => false)) {
      await directBtn.click()
      return
    }
    // Fallback: open dropdown action menu
    await row.locator('.ant-dropdown-trigger, [class*="action"]').first().click()
    await this.page.locator('.ant-dropdown-menu-item').filter({ hasText: /delete|xóa/i }).first().click()
  }

  /**
   * Quick-edit a field inline (if supported by this table).
   */
  async quickEdit(rowText: string, field: string, newValue: string) {
    const row = this.rowByText(rowText)
    const cell = row.locator('td').filter({ hasText: field })
    await cell.dblclick()
    await this.page.locator('input:focus').fill(newValue)
    await this.page.keyboard.press('Enter')
  }
}
