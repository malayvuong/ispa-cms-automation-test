import { uniqueTitle, uniqueSlug } from './shared.data'

export function postCreateData(overrides: Record<string, unknown> = {}) {
  const name = uniqueTitle('Post')
  const slug = uniqueSlug('post')
  return {
    name,
    type: 'post',
    slugs: { slug },
    content: `<p>Test content for ${name}</p>`,
    status: 'published',
    ...overrides,
  }
}

export function postUpdateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('Updated Post'),
    ...overrides,
  }
}
