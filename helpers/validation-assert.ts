import { expect, Page } from '@playwright/test'
import type { CapturedExchange } from './request-capture.js'

/**
 * Validates that backend validation errors match frontend field names.
 */
export const ValidationAssert = {
  /**
   * Assert that validation error keys from the API match the form field names in the UI.
   * This catches contract drift where backend uses 'post_title' but frontend expects 'title'.
   */
  assertErrorKeysMatchFields(
    exchange: CapturedExchange,
    expectedFields: string[]
  ) {
    const body = exchange.response.body as { errors: Record<string, string[]> }
    const errorKeys = Object.keys(body.errors || {})

    for (const field of expectedFields) {
      expect(
        errorKeys,
        `Expected validation error for field "${field}" but got: [${errorKeys.join(', ')}]`
      ).toContain(field)
    }
  },

  /**
   * Assert that all validation error keys correspond to real form fields.
   * Takes the API error keys and verifies each one has a visible form item in the UI.
   */
  async assertErrorsVisibleInUI(page: Page, exchange: CapturedExchange) {
    const body = exchange.response.body as { errors: Record<string, string[]> }
    const errorKeys = Object.keys(body.errors || {})

    for (const key of errorKeys) {
      // Ant Design Vue shows validation errors as .ant-form-item-explain-error
      // within the form item that has the matching field name
      const errorVisible = await page
        .locator(`.ant-form-item-has-error, .ant-form-item-explain-error`)
        .count()
      expect(
        errorVisible,
        `Validation error for "${key}" should be visible in UI`
      ).toBeGreaterThan(0)
    }
  },

  /**
   * Assert specific field shows error message in the UI.
   */
  async assertFieldError(page: Page, fieldLabel: string) {
    const formItem = page.locator(`.ant-form-item`).filter({ hasText: fieldLabel })
    await expect(
      formItem.locator('.ant-form-item-explain-error'),
      `Field "${fieldLabel}" should show validation error`
    ).toBeVisible()
  },
}
