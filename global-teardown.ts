import { ApiClient } from './helpers/api-client'
import { Cleanup } from './fixtures/cleanup.fixture'

export default async function globalTeardown() {
  if (process.env.CLEANUP_AFTER_SUITE === 'true') {
    console.log('[global-teardown] Starting cleanup...')
    const api = new ApiClient()
    await api.login()
    const cleanup = new Cleanup(api)
    await cleanup.cleanupAll()
    console.log('[global-teardown] Cleanup complete')
  }
}
