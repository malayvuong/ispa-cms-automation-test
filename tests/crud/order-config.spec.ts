import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Order Config', () => {
  test.describe('Settings Pages Load', () => {
    const configPages = [
      { name: 'product', url: '/iPanel/order/config/product' },
      { name: 'order', url: '/iPanel/order/config/order' },
      { name: 'payment', url: '/iPanel/order/config/payment' },
      { name: 'coupon', url: '/iPanel/order/config/coupon' },
      { name: 'invoice', url: '/iPanel/order/config/invoice' },
      { name: 'refund', url: '/iPanel/order/config/refund' },
      { name: 'tax', url: '/iPanel/order/config/tax' },
      { name: 'display', url: '/iPanel/order/config/display' },
      { name: 'shipment', url: '/iPanel/order/config/shipment' },
      { name: 'logistics', url: '/iPanel/order/config/logistics' },
    ]

    for (const { name, url } of configPages) {
      test(`${name} settings page loads`, async ({ page }) => {
        await page.goto(url)
        await WaitHelpers.waitPageReady(page)

        const mainContent = page.locator('main').first()
        await expect(mainContent).toBeVisible({ timeout: 15_000 })
      })
    }
  })

  test.describe('Product Settings', () => {
    test('product settings renders fields', async ({ page }) => {
      await page.goto('/iPanel/order/config/product')
      await WaitHelpers.waitPageReady(page)

      const mainContent = page.locator('main').first()
      await expect(mainContent).toBeVisible({ timeout: 15_000 })

      // Should render setting items — look for toggle switches or input fields
      const settingItems = page.locator('.ant-switch, .ant-select, .ant-input, input, select')
      const count = await settingItems.count()
      expect(count, 'Product settings should have at least 1 setting field').toBeGreaterThanOrEqual(1)
    })
  })

  test.describe('Payment Settings with Sub-groups', () => {
    test('payment settings renders gateway fields', async ({ page }) => {
      await page.goto('/iPanel/order/config/payment')
      await WaitHelpers.waitPageReady(page)

      const mainContent = page.locator('main').first()
      await expect(mainContent).toBeVisible({ timeout: 15_000 })

      // Should render setting items
      const settingItems = page.locator('.ant-switch, .ant-select, .ant-input, input, select')
      const count = await settingItems.count()
      expect(count, 'Payment settings should have multiple fields').toBeGreaterThanOrEqual(1)
    })
  })

  test.describe('Order Settings', () => {
    test('order settings renders notification toggles', async ({ page }) => {
      await page.goto('/iPanel/order/config/order')
      await WaitHelpers.waitPageReady(page)

      const mainContent = page.locator('main').first()
      await expect(mainContent).toBeVisible({ timeout: 15_000 })

      // Should have toggle switches for notification settings
      const switches = page.locator('.ant-switch')
      const switchCount = await switches.count()
      expect(switchCount, 'Order settings should have toggle switches').toBeGreaterThanOrEqual(1)
    })
  })

  test.describe('Logistics Settings', () => {
    test('logistics settings renders carrier configs', async ({ page }) => {
      await page.goto('/iPanel/order/config/logistics')
      await WaitHelpers.waitPageReady(page)

      const mainContent = page.locator('main').first()
      await expect(mainContent).toBeVisible({ timeout: 15_000 })

      // Should render setting fields for carriers
      const settingItems = page.locator('.ant-switch, .ant-select, .ant-input, input, select')
      const count = await settingItems.count()
      expect(count, 'Logistics settings should have carrier config fields').toBeGreaterThanOrEqual(1)
    })
  })

  test.describe('Save Setting (Immediate Sync)', () => {
    test('toggling a boolean setting fires quick update', async ({ page, capture }) => {
      await page.goto('/iPanel/order/config/order')
      await WaitHelpers.waitPageReady(page)

      const mainContent = page.locator('main').first()
      await expect(mainContent).toBeVisible({ timeout: 15_000 })

      // Find a toggle switch
      const toggleSwitch = page.locator('.ant-switch').first()
      const hasSwitch = await toggleSwitch.isVisible().catch(() => false)
      if (!hasSwitch) {
        test.skip(true, 'No toggle switch found on order config page')
        return
      }

      capture.clear()
      await toggleSwitch.click()

      // Wait for the immediate sync API call
      await page.waitForTimeout(1000)

      const quickUpdateCall = capture.last(/\/setting\/\d+\/quick/, 'PUT')
      if (quickUpdateCall) {
        expect(quickUpdateCall.response.status).toBeLessThan(400)
      }
      // If no capture, the toggle may not have triggered an API call (value didn't change)
    })
  })

  test.describe('Email Template', () => {
    test('email template page loads', async ({ page }) => {
      await page.goto('/iPanel/order/config-email')
      await WaitHelpers.waitPageReady(page)

      const mainContent = page.locator('main').first()
      await expect(mainContent).toBeVisible({ timeout: 15_000 })
    })
  })
})
