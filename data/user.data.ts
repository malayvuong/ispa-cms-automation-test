import { uniqueTitle, uniqueEmail, uniqueId } from './shared.data'

export function userCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('User'),
    username: `e2e-user-${Date.now()}`,
    email: uniqueEmail(),
    password: 'TestPassword123!',
    password_confirmation: 'TestPassword123!',
    status: 'user_active',
    roles: [2], // Administrator role
    ...overrides,
  }
}

export function userUpdateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('UserUpd'),
    ...overrides,
  }
}
