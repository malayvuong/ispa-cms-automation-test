import { test as setup, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const authFile = path.join(process.cwd(), '.auth', 'storage.json')
const email = process.env.ADMIN_EMAIL || 'test@ispa.io'
const password = process.env.ADMIN_PASSWORD || 'secret'

setup('authenticate via real login', async ({ page }) => {
  // Navigate to login page
  await page.goto('/iPanel/auth/sign-in')

  // Wait for the login form to be ready
  await page.waitForLoadState('domcontentloaded')

  // Fill login form — Ant Design Vue form items
  // Email field
  await page.locator('input[type="text"], input[type="email"]').first().fill(email)
  // Password field
  await page.locator('input[type="password"]').first().fill(password)

  // Submit the form
  await page.locator('button[type="submit"]').first().click()

  // Wait for redirect to dashboard (successful login)
  await page.waitForURL('**/iPanel/**', { timeout: 15_000 })

  // Verify we are logged in — dashboard or any authenticated page should load
  await expect(page).not.toHaveURL(/sign-in/)

  // Save auth state (cookies + localStorage)
  fs.mkdirSync(path.dirname(authFile), { recursive: true })
  await page.context().storageState({ path: authFile })
})
