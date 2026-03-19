/**
 * Each test run gets a unique runId.
 * Format: {YYYYMMDD}T{HHmm}-{random5}
 * This allows cleanup to target a specific run.
 */
const now = new Date()
const datePart = now.toISOString().replace(/[-:]/g, '').slice(0, 13) // 20260319T0030
const randomPart = Math.random().toString(36).slice(2, 7)

export const RunId = `${datePart}-${randomPart}`
export const TestPrefix = process.env.TEST_DATA_PREFIX || 'e2e-test'
export const FullPrefix = `${TestPrefix}-${RunId}`

export function uniqueId(): string {
  return `${FullPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function uniqueTitle(base: string): string {
  return `${FullPrefix} ${base} ${Date.now()}`
}

export function uniqueEmail(): string {
  return `${FullPrefix}-${Date.now()}@test.ispa.io`.toLowerCase()
}

export function uniqueSlug(base: string): string {
  return `${FullPrefix}-${base}-${Date.now()}`.toLowerCase().replace(/[^a-z0-9-]/g, '-')
}
