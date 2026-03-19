import { test as base } from '@playwright/test'
import { ApiClient } from '../helpers/api-client'
import { RequestCapture } from '../helpers/request-capture'
import { DataFactory } from './data.factory'
import { Cleanup } from './cleanup.fixture'
import { TableScreen } from '../screens/base/table.screen'
import { FormScreen } from '../screens/base/form.screen'
import { ModalScreen } from '../screens/base/modal.screen'
import { SidebarScreen } from '../screens/base/sidebar.screen'
import { FailureReporter } from '../helpers/failure-reporter'

/**
 * Cached API token to avoid hitting the login rate limit (10 req/min).
 * Shared across all tests within the same worker process.
 */
let cachedToken: string | undefined

/**
 * Full test fixture with all cross-system test tools.
 * Use this as the base for all test files.
 */
export const test = base.extend<{
  api: ApiClient
  capture: RequestCapture
  factory: DataFactory
  cleanup: Cleanup
  table: TableScreen
  form: FormScreen
  modal: ModalScreen
  sidebar: SidebarScreen
}>({
  api: async ({}, use) => {
    const client = new ApiClient()
    if (cachedToken) {
      client.setToken(cachedToken)
    } else {
      await client.login()
      cachedToken = (client as any).token
    }
    await use(client)
  },

  capture: async ({ page }, use) => {
    const capture = new RequestCapture(page)
    await capture.start()
    await use(capture)
    capture.stop()
  },

  factory: async ({ api }, use) => {
    await use(new DataFactory(api))
  },

  cleanup: async ({ api }, use) => {
    await use(new Cleanup(api))
  },

  table: async ({ page }, use) => {
    await use(new TableScreen(page))
  },

  form: async ({ page }, use) => {
    await use(new FormScreen(page))
  },

  modal: async ({ page }, use) => {
    await use(new ModalScreen(page))
  },

  sidebar: async ({ page }, use) => {
    await use(new SidebarScreen(page))
  },
})

export { expect } from '@playwright/test'
export { FailureReporter }

// Auto-dump failure context pattern — add to test files that need it:
//
// test.afterEach(async ({ page, capture }, testInfo) => {
//   if (testInfo.status !== 'passed') {
//     await FailureReporter.dump({
//       testName: testInfo.title,
//       timestamp: new Date().toISOString(),
//       currentUrl: page.url(),
//       lastApiExchange: capture.last(/\/api\//),
//       allApiExchanges: capture.all(),
//       errorMessage: testInfo.error?.message || 'Unknown error',
//     })
//   }
// })
