const PREFIX = process.env.TEST_DATA_PREFIX || 'e2e-test'

/**
 * Generates unique test data identifiers.
 * All test-created records use this prefix for easy identification and cleanup.
 */
export const TestPrefix = PREFIX

export function uniqueId(): string {
  return `${PREFIX}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function uniqueTitle(base: string): string {
  return `${PREFIX} ${base} ${Date.now()}`
}

export function uniqueEmail(): string {
  return `${PREFIX}-${Date.now()}@test.ispa.io`
}

export function uniqueSlug(base: string): string {
  return `${PREFIX}-${base}-${Date.now()}`
}
