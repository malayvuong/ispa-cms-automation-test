import { uniqueTitle } from './shared.data'

export function roleCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('Role'),
    ...overrides,
  }
}
