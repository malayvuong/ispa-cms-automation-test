import { Page, Locator, expect } from '@playwright/test'
import { WaitHelpers } from '../helpers/wait-helpers'

/**
 * Shared table interactions for admin list pages.
 * Works with Ant Design Vue <a-table> component.
 */
export class TableScreen {
  readonly table: Locator

  constructor(private page: Page) {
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
   * Looks for edit icon/button in the row's action column.
   */
  async clickRowEdit(rowText: string) {
    const row = this.rowByText(rowText)
    await row.locator('a[href*="update"], a[href*="edit"], button').filter({ hasText: /edit|Edit|sửa/i }).first().click()
  }

  /**
   * Click the delete action for a row containing specific text.
   */
  async clickRowDelete(rowText: string) {
    const row = this.rowByText(rowText)
    await row.locator('button, .ant-btn-danger, [class*="delete"]').filter({ hasText: /delete|Delete|xóa/i }).first().click()
  }

  /**
   * Search using the table's search input.
   */
  async search(query: string) {
    const searchInput = this.page.locator('input[placeholder*="search" i], input[placeholder*="tìm" i]').first()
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
