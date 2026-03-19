import { uniqueTitle, uniqueSlug } from './shared.data'

export function reProjectCreateData(overrides: Record<string, unknown> = {}) {
  const name = uniqueTitle('REProject')
  return {
    name,
    slugs: { slug: uniqueSlug('re-project') },
    content: [{ type: 'text', body: `<p>Project description for ${name}</p>` }],
    description: `Test real estate project ${name}`,
    city: 'Ho Chi Minh',
    district: 'District 1',
    status: 'published',
    ...overrides,
  }
}

export function reInvestorCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('REInvestor'),
    company_name: `E2E Corp ${Date.now()}`,
    year_founded: '2015',
    status: 'published',
    ...overrides,
  }
}

export function rePropertyCreateData(overrides: Record<string, unknown> = {}) {
  const name = uniqueTitle('REProperty')
  return {
    name,
    slugs: { slug: uniqueSlug('re-property') },
    content: [{ type: 'text', body: `<p>Property description for ${name}</p>` }],
    price: 5000000000,
    area: 120,
    bedrooms: 3,
    bathrooms: 2,
    floor: 5,
    direction: 'east',
    status: 'published',
    ...overrides,
  }
}
