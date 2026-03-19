import { ApiClient } from './helpers/api-client'
import { Cleanup } from './fixtures/cleanup.fixture'

/**
 * Runs once after ALL tests complete.
 * Sweeps all test-created records (identified by prefix).
 */
export default async function globalTeardown() {
  if (process.env.CLEANUP_AFTER_SUITE === 'true') {
    const api = new ApiClient()
    await api.login()
    const cleanup = new Cleanup(api)
    await cleanup.cleanupAll()
    console.log('[global-teardown] Test data cleanup complete')
  }
}
