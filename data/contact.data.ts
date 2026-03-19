import { uniqueTitle, uniqueEmail } from './shared.data'

export function contactCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('Contact'),
    email: uniqueEmail(),
    mobile: `09${Date.now().toString().slice(-8)}`,
    source: 'e2e-test',
    type: 'customer',
    ...overrides,
  }
}
