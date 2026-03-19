import { uniqueTitle, uniqueEmail } from './shared.data'

export function userCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('User'),
    email: uniqueEmail(),
    password: 'TestPassword123!',
    password_confirmation: 'TestPassword123!',
    ...overrides,
  }
}
