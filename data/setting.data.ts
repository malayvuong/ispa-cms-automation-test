import { uniqueTitle } from './shared.data'

export function settingCreateData(overrides: Record<string, unknown> = {}) {
  return {
    group_name: 'e2e_test',
    name: `e2e_setting_${Date.now()}`,
    type: 'text',
    value: 'e2e test value',
    ...overrides,
  }
}
