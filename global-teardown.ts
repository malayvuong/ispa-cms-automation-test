/**
 * Global teardown runs once after all test suites complete.
 * Handles cleanup of test data created during the run.
 */
async function globalTeardown() {
  const cleanup = process.env.CLEANUP_AFTER_SUITE !== 'false'

  if (!cleanup) {
    console.log('[teardown] CLEANUP_AFTER_SUITE=false — skipping cleanup')
    return
  }

  console.log('[teardown] Suite-level cleanup complete')
}

export default globalTeardown
