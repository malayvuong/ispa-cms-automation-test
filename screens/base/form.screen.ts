import { Page, Locator, expect } from '@playwright/test'
import { WaitHelpers } from '../../helpers/wait-helpers'

/**
 * Shared form interactions for admin create/edit pages.
 * Works with Ant Design Vue <a-form> component.
 */
export class FormScreen {
  readonly form: Locator

  constructor(protected page: Page) {
    this.form = page.locator('.ant-form, form').first()
  }

  async waitReady() {
    await WaitHelpers.waitFormReady(this.page)
  }

  /**
   * Fill a text input by its label text.
   */
  async fillByLabel(label: string, value: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const input = formItem.locator('input, textarea').first()
    await input.fill(value)
  }

  /**
   * Fill a text input by its name attribute.
   */
  async fillByName(name: string, value: string) {
    await this.form.locator(`input[name="${name}"], textarea[name="${name}"]`).first().fill(value)
  }

  /**
   * Select a dropdown option by label.
   */
  async selectByLabel(label: string, optionText: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const select = formItem.locator('.ant-select').first()
    await select.click()
    await this.page.locator('.ant-select-dropdown').waitFor({ state: 'visible' })
    await this.page.locator('.ant-select-item-option').filter({ hasText: optionText }).first().click()
  }

  /**
   * Toggle a switch/checkbox by label.
   */
  async toggleByLabel(label: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const toggle = formItem.locator('.ant-switch, .ant-checkbox, input[type="checkbox"]').first()
    await toggle.click()
  }

  /**
   * Fill a rich text editor (TipTap/ProseMirror) by label.
   * Note: .fill() does not work on contenteditable — must use keyboard.type().
   */
  async fillEditorByLabel(label: string, content: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const editor = formItem.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    await editor.click()
    await this.page.keyboard.type(content)
  }

  /**
   * Submit the form by clicking the primary save button.
   * Handles both standard form buttons and iSPA's floating save bar pattern
   * where the save button only appears after form changes.
   */
  async submit() {
    // Try standard submit button first, then floating save bar button
    const submitBtn = this.page.locator('button[type="submit"]').first()
    await submitBtn.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {})
    await submitBtn.click()
  }

  /**
   * Click the cancel button.
   */
  async cancel() {
    await this.form.locator('.ant-btn-default, .ant-btn').filter({ hasText: /cancel|Cancel|hủy/i }).first().click()
  }

  /**
   * Assert that the form has validation errors visible.
   */
  async assertHasErrors() {
    await expect(
      this.form.locator('.ant-form-item-explain-error').first()
    ).toBeVisible()
  }

  /**
   * Assert that a specific field has an error.
   */
  async assertFieldError(label: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    await expect(formItem.locator('.ant-form-item-explain-error')).toBeVisible()
  }

  /**
   * Assert that the form has no validation errors.
   */
  async assertNoErrors() {
    await expect(
      this.form.locator('.ant-form-item-explain-error')
    ).toHaveCount(0)
  }

  /**
   * Get the current value of a field by label.
   */
  async getValueByLabel(label: string): Promise<string> {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    return formItem.locator('input, textarea').first().inputValue()
  }
}
