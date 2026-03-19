import { Page, expect } from '@playwright/test'
import { WaitHelpers } from '../../helpers/wait-helpers'

/**
 * Admin sidebar navigation interactions.
 */
export class SidebarScreen {
  constructor(private page: Page) {}

  /**
   * Navigate to a page by clicking sidebar menu items.
   * @param menuPath - Array of menu labels, e.g., ['Content', 'Posts']
   */
  async navigateTo(...menuPath: string[]) {
    for (const item of menuPath) {
      await this.page.locator('.ant-menu-item, .ant-menu-submenu-title').filter({ hasText: item }).first().click()
    }
    await WaitHelpers.waitPageReady(this.page)
  }

  /**
   * Assert a menu item is visible in the sidebar.
   */
  async assertMenuVisible(label: string) {
    await expect(
      this.page.locator('.ant-menu-item, .ant-menu-submenu-title').filter({ hasText: label }).first()
    ).toBeVisible()
  }

  /**
   * Assert a menu item is NOT visible (e.g., due to permissions).
   */
  async assertMenuHidden(label: string) {
    await expect(
      this.page.locator('.ant-menu-item, .ant-menu-submenu-title').filter({ hasText: label })
    ).toHaveCount(0)
  }
}
