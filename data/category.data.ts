import { uniqueTitle, uniqueSlug } from './shared.data'

export function categoryCreateData(overrides: Record<string, unknown> = {}) {
  const name = uniqueTitle('Category')
  return {
    name,
    slugs: { slug: uniqueSlug('category') },
    status: 'published',
    language_id: 1,
    ...overrides,
  }
}
