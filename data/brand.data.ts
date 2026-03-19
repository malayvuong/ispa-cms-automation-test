import { uniqueTitle } from './shared.data'

export function brandCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('Brand'),
    history: [{ year: '2020', content: 'Founded for testing' }],
    year_founded: '2020',
    status: 'published',
    ...overrides,
  }
}

export function brandUpdateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('BrandUpd'),
    ...overrides,
  }
}
