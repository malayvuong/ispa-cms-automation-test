import { test as base } from '@playwright/test'
import { ApiClient } from '../helpers/api-client.js'

/**
 * Extended test fixture providing an authenticated API client.
 *
 * Usage:
 *   import { test, expect } from '../fixtures/auth.fixture.js'
 *
 * The browser context already has auth state via storageState in playwright.config.ts.
 * This fixture adds a pre-authenticated ApiClient for direct API calls
 * (setup/teardown, seeding data, verifying backend state).
 */
export const test = base.extend<{ apiClient: ApiClient }>({
  apiClient: async ({}, use) => {
    const client = new ApiClient()
    await client.login()
    await use(client)
  },
})

export { expect } from '@playwright/test'
