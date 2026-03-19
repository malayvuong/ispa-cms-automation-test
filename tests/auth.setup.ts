import { test as setup, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const authFile = path.join(process.cwd(), '.auth', 'storage.json')
const username = process.env.ADMIN_USERNAME || 'admin'
const password = process.env.ADMIN_PASSWORD || 'secret'

setup('authenticate via real login', async ({ page }) => {
  // Navigate to login page
  await page.goto('/iPanel/auth/sign-in')

  // Wait for the login form to be ready
  await page.waitForLoadState('domcontentloaded')

  // Fill login form — Ant Design Vue form items
  // Username field
  await page.locator('input[type="text"], input[type="email"]').first().fill(username)
  // Password field
  await page.locator('input[type="password"]').first().fill(password)

  // Intercept the auth API response to verify login succeeds
  const authResponse = page.waitForResponse(
    (res) => res.url().includes('/auth/sign-in') && res.request().method() === 'POST',
    { timeout: 15_000 },
  )

  // Submit the form
  await page.locator('button[type="submit"]').first().click()

  // Verify the auth API returned success
  const response = await authResponse
  const body = await response.json()
  expect(body.status, `Login failed: ${JSON.stringify(body.message)}`).toBe('success')

  // Wait for SPA to process the auth response and settle
  await page.waitForLoadState('networkidle')

  // Save auth state (cookies + localStorage)
  fs.mkdirSync(path.dirname(authFile), { recursive: true })
  await page.context().storageState({ path: authFile })
})
