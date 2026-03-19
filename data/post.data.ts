import { uniqueTitle, uniqueSlug } from './shared.data'

export function postCreateData(overrides: Record<string, unknown> = {}) {
  const title = uniqueTitle('Post')
  return {
    title,
    slug: uniqueSlug('post'),
    content: `<p>Test content for ${title}</p>`,
    status: 'draft',
    ...overrides,
  }
}

export function postUpdateData(overrides: Record<string, unknown> = {}) {
  return {
    title: uniqueTitle('Updated Post'),
    ...overrides,
  }
}
