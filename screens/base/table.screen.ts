import { Page, Locator, expect } from '@playwright/test'
import { WaitHelpers } from '../../helpers/wait-helpers'

/**
 * Shared table interactions for admin list pages.
 * Works with Ant Design Vue <a-table> component.
 */
export class TableScreen {
  readonly table: Locator

  constructor(protected page: Page) {
    this.table = page.locator('.ant-table-wrapper').first()
  }

  async waitLoaded() {
    await WaitHelpers.waitTableLoaded(this.page)
  }

  /**
   * Get all visible rows in the table body.
   */
  rows(): Locator {
    return this.table.locator('.ant-table-tbody .ant-table-row')
  }

  /**
   * Get the count of visible table rows.
   */
  async rowCount(): Promise<number> {
    return this.rows().count()
  }

  /**
   * Find a row containing specific text.
   */
  rowByText(text: string): Locator {
    return this.rows().filter({ hasText: text })
  }

  /**
   * Click the edit action for a row containing specific text.
   * iSPA CMS uses <span role="button"> with color classes for action icons:
   * - view: text-green-500
   * - edit: text-blue-500
   * - delete: text-rose-500
   */
  async clickRowEdit(rowText: string) {
    const row = this.rowByText(rowText)
    // Try text-based button/link first
    const textBtn = row.locator('a[href*="update"], a[href*="edit"], button').filter({ hasText: /edit|Edit|sửa/i }).first()
    if (await textBtn.isVisible().catch(() => false)) {
      await textBtn.click()
    } else {
      // Icon-only: edit is the blue action span, or second-to-last role="button" in action cell
      const editIcon = row.locator('[role="button"].text-blue-500').first()
      if (await editIcon.isVisible().catch(() => false)) {
        await editIcon.click()
      } else {
        const actionBtns = row.locator('.ant-table-cell-fix-right [role="button"], td:last-child [role="button"]')
        const count = await actionBtns.count()
        await actionBtns.nth(count >= 3 ? count - 2 : count - 1).click()
      }
    }
  }

  /**
   * Click the delete action for a row containing specific text.
   * iSPA CMS uses <span role="button" class="text-rose-500"> for delete icons.
   */
  async clickRowDelete(rowText: string) {
    const row = this.rowByText(rowText)
    // Try text-based first
    const textBtn = row.locator('button, .ant-btn-danger').filter({ hasText: /delete|Delete|xóa/i }).first()
    if (await textBtn.isVisible().catch(() => false)) {
      await textBtn.click()
    } else {
      // Icon-only: delete is the rose/red colored action span
      const deleteIcon = row.locator('[role="button"].text-rose-500').first()
      if (await deleteIcon.isVisible().catch(() => false)) {
        await deleteIcon.click()
      } else {
        // Fallback: last role="button" in the action cell
        const actionBtns = row.locator('.ant-table-cell-fix-right [role="button"], td:last-child [role="button"]')
        await actionBtns.last().click()
      }
    }
  }

  /**
   * Search using the module's search input (not the global header search).
   * Targets the search input within the main content area.
   */
  async search(query: string) {
    // Target module search within main content, avoiding global header search
    const mainContent = this.page.locator('main, [class*="content"]').first()
    const searchInput = mainContent.locator('input[placeholder*="search" i], input[placeholder*="tìm" i], input[placeholder*="Search" i]').first()
    await searchInput.fill(query)
    await searchInput.press('Enter')
    await this.waitLoaded()
  }

  /**
   * Click pagination page number.
   */
  async goToPage(pageNum: number) {
    await this.page.locator(`.ant-pagination-item[title="${pageNum}"]`).click()
    await this.waitLoaded()
  }

  /**
   * Click a column header to sort.
   */
  async sortByColumn(columnText: string) {
    await this.table.locator('.ant-table-column-sorters, th').filter({ hasText: columnText }).first().click()
    await this.waitLoaded()
  }

  /**
   * Select a row's checkbox by row text.
   */
  async selectRow(rowText: string) {
    const row = this.rowByText(rowText)
    await row.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()
  }

  /**
   * Select all rows via the header checkbox.
   */
  async selectAll() {
    await this.table
      .locator('.ant-table-thead .ant-checkbox-input, .ant-table-thead input[type="checkbox"]')
      .first()
      .check()
  }

  /**
   * Assert a row with specific text exists.
   */
  async assertRowExists(text: string) {
    await expect(this.rowByText(text)).toBeVisible()
  }

  /**
   * Assert a row with specific text does NOT exist.
   */
  async assertRowNotExists(text: string) {
    await expect(this.rowByText(text)).not.toBeVisible()
  }

  /**
   * Assert the table has exactly N rows.
   */
  async assertRowCount(count: number) {
    await expect(this.rows()).toHaveCount(count)
  }

  /**
   * Assert the table is empty (shows empty state).
   */
  async assertEmpty() {
    await expect(
      this.table.locator('.ant-empty, .ant-table-placeholder')
    ).toBeVisible()
  }
}
