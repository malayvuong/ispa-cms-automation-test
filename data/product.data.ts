import { uniqueTitle, uniqueSlug, uniqueId } from './shared.data'

export function productCreateData(overrides: Record<string, unknown> = {}) {
  const name = uniqueTitle('Product')
  return {
    name,
    sku: `e2e-sku-${Date.now()}`,
    slugs: { slug: uniqueSlug('product') },
    description: `Test product description for ${name}`,
    content: [{ type: 'text', body: `<p>Content for ${name}</p>` }],
    status: 'published',
    language_id: 1,
    ...overrides,
  }
}

export function productUpdateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('ProductUpd'),
    ...overrides,
  }
}
