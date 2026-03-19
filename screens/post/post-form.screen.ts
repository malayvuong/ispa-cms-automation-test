import { Page } from '@playwright/test'
import { FormScreen } from '../base/form.screen'

/**
 * Post-specific form interactions.
 * Handles TipTap editor, slug auto-generation, category tree select,
 * publication date picker, and thumbnail upload.
 */
export class PostFormScreen extends FormScreen {
  constructor(page: Page) {
    super(page)
  }

  /**
   * Fill the TipTap content editor.
   */
  async fillContent(content: string) {
    await this.fillEditorByLabel('Content', content)
  }

  /**
   * Select a category from the category tree selector.
   */
  async selectCategory(categoryName: string) {
    const categoryInput = this.page.locator('.ant-form-item').filter({ hasText: /category|danh mục/i })
    await categoryInput.locator('.ant-select, .ant-tree-select').first().click()
    await this.page.locator('.ant-select-tree-treenode, .ant-tree-treenode').filter({ hasText: categoryName }).first().click()
  }

  /**
   * Set publication status (draft, published).
   */
  async setPublishStatus(status: 'draft' | 'published') {
    const statusSelect = this.page.locator('.ant-form-item').filter({ hasText: /status|trạng thái/i })
    if (await statusSelect.isVisible()) {
      await statusSelect.locator('.ant-select').first().click()
      await this.page.locator('.ant-select-item-option').filter({ hasText: new RegExp(status, 'i') }).first().click()
    }
  }
}
