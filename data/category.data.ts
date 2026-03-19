import { uniqueTitle, uniqueSlug } from './shared.data'

export function categoryCreateData(overrides: Record<string, unknown> = {}) {
  return {
    title: uniqueTitle('Category'),
    slug: uniqueSlug('category'),
    ...overrides,
  }
}
