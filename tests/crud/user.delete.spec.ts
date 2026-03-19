import { test, expect } from '../../fixtures/module.fixture'

test.describe('User Delete', () => {
  test('delete user via popconfirm', async ({ page, table, factory, capture }) => {
    const user = await factory.createUser()
    const name = user.name

    expect(user.response.status, 'DataFactory.createUser() failed — backend or auth may be broken').toBe('success')
    expect(user.uuid, 'DataFactory.createUser() did not return UUID').toBeTruthy()

    await page.goto('/iPanel/user/manage')
    await table.waitLoaded()

    // Verify user row is visible (no filtering needed — small dataset)
    const row = table.rowByText(name)
    await expect(row).toBeVisible({ timeout: 10_000 })

    // Click the delete icon (rose-colored)
    const deleteIcon = row.locator('.text-rose-500').first()
    await expect(deleteIcon).toBeVisible({ timeout: 5000 })
    await deleteIcon.click()

    // Wait for popconfirm to appear
    const popover = page.locator('.ant-popover').filter({ hasText: /xóa|delete/i }).first()
    await expect(popover).toBeVisible({ timeout: 5000 })

    // Click the confirm ("Xóa") button and wait for DELETE response
    const confirmBtn = popover.locator('button').filter({ hasText: /Xóa|Delete/i }).first()
    await expect(confirmBtn).toBeVisible()

    const deleteResponse = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/user/') && resp.request().method() === 'DELETE',
        { timeout: 10_000 },
      ),
      confirmBtn.click(),
    ]).then(([resp]) => resp).catch(() => null)

    expect(deleteResponse, 'DELETE /user/{uuid} response not received — API call should have been triggered').toBeTruthy()

    expect(deleteResponse!.status(), `Expected success but got ${deleteResponse!.status()}`).toBeLessThan(400)

    // Verify the DELETE URL contains the user's UUID
    const deleteUrl = deleteResponse!.url()
    expect(deleteUrl).toContain(user.uuid!)
  })

  test('delete endpoint uses UUID, not numeric ID', async ({ page, table, factory, capture }) => {
    const user = await factory.createUser()

    expect(user.uuid, 'DataFactory.createUser() failed — backend or auth may be broken').toBeTruthy()

    await page.goto('/iPanel/user/manage')
    await table.waitLoaded()

    const row = table.rowByText(user.name)
    await expect(row).toBeVisible({ timeout: 10_000 })

    // Click delete icon
    const deleteIcon = row.locator('.text-rose-500').first()
    await expect(deleteIcon).toBeVisible({ timeout: 3000 })
    await deleteIcon.click()

    // Wait for popconfirm
    const popover = page.locator('.ant-popover').filter({ hasText: /xóa|delete/i }).first()
    await expect(popover).toBeVisible({ timeout: 5000 })

    const confirmBtn = popover.locator('button').filter({ hasText: /Xóa|Delete/i }).first()
    await expect(confirmBtn).toBeVisible()

    const deleteResponse = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('/user/') && resp.request().method() === 'DELETE',
        { timeout: 10_000 },
      ),
      confirmBtn.click(),
    ]).then(([resp]) => resp).catch(() => null)

    expect(deleteResponse, 'DELETE /user/{uuid} response not received — API call should have been triggered').toBeTruthy()

    // CRITICAL: The DELETE endpoint must use UUID, not numeric ID
    const urlPath = new URL(deleteResponse!.url()).pathname
    const uuidMatch = urlPath.match(/\/user\/([^/]+)$/)
    expect(uuidMatch, 'DELETE URL should contain /user/{identifier}').not.toBeNull()

    const identifier = uuidMatch![1]
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier)
    expect(isUuid, `Delete should use UUID but got "${identifier}"`).toBe(true)
  })
})
