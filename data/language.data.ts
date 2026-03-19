import { uniqueTitle } from './shared.data'

export function languageCreateData(overrides: Record<string, unknown> = {}) {
  const ts = Date.now()
  return {
    name: uniqueTitle('Lang'),
    path: `e${ts.toString().slice(-3)}`,
    code: `e${ts.toString().slice(-3)}`,
    flag: 'vn',
    ...overrides,
  }
}
