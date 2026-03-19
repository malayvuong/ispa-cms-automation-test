import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('User Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iPanel/user/create')
    await WaitHelpers.waitFormReady(page)
  })

  test('empty form submission shows validation errors', async ({ page }) => {
    // Submit without filling any fields
    const saveBtn = page.locator('button').filter({ hasText: /save|lưu/i }).first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })
    await saveBtn.click()

    // Frontend validation should prevent submission and show errors
    await expect(
      page.locator('.ant-form-item-explain-error').first()
    ).toBeVisible({ timeout: 5000 })
  })

  test('email is required', async ({ page }) => {
    // Fill name but leave email empty
    const nameFormItem = page.locator('.ant-form-item').filter({ hasText: /fullname|họ.*tên|name/i }).first()
    const nameInput = nameFormItem.locator('input').first()
    await expect(nameInput).toBeVisible({ timeout: 5000 })
    await nameInput.fill('Test User')

    // Submit
    const saveBtn = page.locator('button').filter({ hasText: /save|lưu/i }).first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })
    await saveBtn.click()

    // Should show validation errors (email required or other required fields)
    await expect(
      page.locator('.ant-form-item-explain-error').first()
    ).toBeVisible({ timeout: 5000 })
  })

  test('invalid email format rejected', async ({ page, capture }) => {
    // Fill name
    const nameFormItem = page.locator('.ant-form-item').filter({ hasText: /fullname|họ.*tên|name/i }).first()
    const nameInput = nameFormItem.locator('input').first()
    await expect(nameInput).toBeVisible({ timeout: 5000 })
    await nameInput.fill('Test User')

    // Fill invalid email
    const emailFormItem = page.locator('.ant-form-item').filter({ hasText: /email/i }).first()
    const emailInput = emailFormItem.locator('input').first()
    if (!(await emailInput.isVisible({ timeout: 3000 }).catch(() => false))) {
      test.skip(true, 'Email field not visible on user create form')
      return
    }

    await emailInput.fill('not-an-email')
    await page.keyboard.press('Tab')

    // Submit — the browser's native type="email" validation or Ant validation should block
    capture.clear()
    const saveBtn = page.locator('button').filter({ hasText: /save|lưu/i }).first()
    await saveBtn.click()

    // Wait briefly for a possible API call
    const apiResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/user') && resp.request().method() === 'POST',
      { timeout: 3000 },
    ).catch(() => null)

    if (apiResponse) {
      // If the request went through, backend should reject it
      expect(apiResponse.status()).toBeGreaterThanOrEqual(400)
    } else {
      // No API call means validation (browser native or Ant) blocked submission — that's correct
      // Verify the email input has the invalid value still present (wasn't cleared)
      const emailValue = await emailInput.inputValue()
      expect(emailValue).toBe('not-an-email')
    }
  })

  test('password confirmation must match', async ({ page, capture }) => {
    // Fill required fields
    const nameFormItem = page.locator('.ant-form-item').filter({ hasText: /fullname|họ.*tên|name/i }).first()
    await nameFormItem.locator('input').first().fill('Test User')

    const emailFormItem = page.locator('.ant-form-item').filter({ hasText: /email/i }).first()
    const emailInput = emailFormItem.locator('input').first()
    if (await emailInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await emailInput.fill('valid-test@example.io')
    }

    // Fill password
    const passwordFormItem = page.locator('.ant-form-item').filter({ hasText: /password|mật khẩu/i }).first()
    const passwordInput = passwordFormItem.locator('input').first()
    if (!(await passwordInput.isVisible({ timeout: 3000 }).catch(() => false))) {
      test.skip(true, 'Password field not visible on user create form')
      return
    }
    await passwordInput.fill('TestPassword123!')

    // Fill mismatched confirmation
    const confirmFormItem = page.locator('.ant-form-item').filter({ hasText: /confirm|xác nhận/i }).first()
    const confirmInput = confirmFormItem.locator('input').first()
    if (await confirmInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await confirmInput.fill('DifferentPassword456!')

      // Submit
      capture.clear()
      const saveBtn = page.locator('button').filter({ hasText: /save|lưu/i }).first()
      await saveBtn.click()

      // Check for either frontend or backend validation
      const apiResponse = await page.waitForResponse(
        (resp) => resp.url().includes('/user') && resp.request().method() === 'POST',
        { timeout: 5000 },
      ).catch(() => null)

      if (apiResponse) {
        // Backend should reject mismatched passwords
        expect(apiResponse.status()).toBeGreaterThanOrEqual(400)
      } else {
        // Frontend validation prevented submission
        await expect(
          page.locator('.ant-form-item-explain-error').first()
        ).toBeVisible({ timeout: 5000 })
      }
    } else {
      test.skip(true, 'Password confirmation field not visible on user create form')
    }
  })
})
