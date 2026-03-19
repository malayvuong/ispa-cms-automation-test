import { Page, expect } from '@playwright/test'

/**
 * Wait helpers for common admin page states.
 */
export const WaitHelpers = {
  /**
   * Wait for a page to be fully loaded (no spinner, main content visible).
   * Avoids networkidle which is unreliable for SPAs with WebSocket/polling.
   */
  async waitPageReady(page: Page, timeout = 15_000) {
    // Wait for any loading spinners to disappear
    await page.locator('.ant-spin-spinning').waitFor({ state: 'hidden', timeout }).catch(() => {})
    // Wait for DOM to be stable (domcontentloaded is more reliable than networkidle for SPAs)
    await page.waitForLoadState('domcontentloaded', { timeout }).catch(() => {})
    // Extra: wait for Ant skeleton placeholders to disappear
    await page.locator('.ant-skeleton').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {})
  },

  /**
   * Wait for a table to finish loading data.
   */
  async waitTableLoaded(page: Page, timeout = 15_000) {
    // Wait for table loading overlay to disappear
    await page.locator('.ant-table-loading, .ant-spin-spinning').waitFor({ state: 'hidden', timeout }).catch(() => {})
    // Ensure at least the table wrapper is present
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible({ timeout })
  },

  /**
   * Wait for a form to be ready (loaded, no skeleton).
   */
  async waitFormReady(page: Page, timeout = 15_000) {
    await page.locator('.ant-skeleton').waitFor({ state: 'hidden', timeout }).catch(() => {})
    await expect(page.locator('.ant-form, form').first()).toBeVisible({ timeout })
  },

  /**
   * Wait for navigation sidebar to be rendered.
   */
  async waitSidebarReady(page: Page, timeout = 10_000) {
    await expect(page.locator('.ant-layout-sider, .ant-menu').first()).toBeVisible({ timeout })
  },
}
