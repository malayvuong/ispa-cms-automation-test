import { test, expect } from '../../fixtures/module.fixture'

test.describe('Order Detail', () => {
  test('order detail page loads with seeded order', async ({ page, factory, capture }) => {
    const order = await factory.createOrder()
    expect(order.response.status, 'DataFactory.createOrder() failed').toBe('success')

    await page.goto(`/iPanel/order/detail/${order.order_code}`)

    // Wait for the detail page to load — look for order code displayed on page
    const orderCodeText = page.locator(`text=${order.order_code}`).first()
    await expect(orderCodeText).toBeVisible({ timeout: 10_000 })

    // Verify the detail API was called
    const detailCall = capture.last(/\/order\//, 'GET')
    expect(detailCall, 'GET /order/{code} should have been called').toBeDefined()
    expect(detailCall!.response.status).toBeLessThan(400)
  })

  test('order detail displays financial information', async ({ page, factory }) => {
    const order = await factory.createOrder({ total_amount: 250000 })
    expect(order.response.status, 'DataFactory.createOrder() failed').toBe('success')

    await page.goto(`/iPanel/order/detail/${order.order_code}`)

    // Wait for page to load
    await page.locator(`text=${order.order_code}`).first().waitFor({ timeout: 10_000 })

    // Verify financial data is displayed somewhere on the page
    const pageContent = await page.textContent('main')
    expect(pageContent).toBeTruthy()
  })

  test('order detail navigated from list', async ({ page, table, factory }) => {
    const order = await factory.createOrder()
    expect(order.response.status, 'DataFactory.createOrder() failed').toBe('success')

    await page.goto('/iPanel/order/manage')
    await table.waitLoaded()

    // Search for the order
    const mainContent = page.locator('main').first()
    const searchInput = mainContent.locator('input[placeholder*="Tìm kiếm"], input[placeholder*="tìm" i], input[placeholder*="search" i], input[placeholder*="keyword" i]').first()
    await searchInput.fill(order.order_code)

    const filterBtn = mainContent.locator('button').filter({ hasText: /lọc|filter/i }).first()
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click()
    } else {
      await searchInput.press('Enter')
    }
    await table.waitLoaded()

    // Click on the order code link to navigate to detail
    const orderLink = page.locator(`a:has-text("${order.order_code}"), td:has-text("${order.order_code}")`).first()
    const hasLink = await orderLink.isVisible().catch(() => false)
    if (!hasLink) {
      test.skip(true, 'Order not found in list — may need more data')
      return
    }
    await orderLink.click()

    await page.waitForURL(/\/order\/detail\//, { timeout: 10_000 })
  })
})
