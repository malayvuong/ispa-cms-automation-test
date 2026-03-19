/**
 * Source of truth: which identifier type each entity uses.
 * Derived from backend route definitions and model architecture.
 *
 * RULES:
 * - 'uuid': route param is UUID v4, create response MUST include uuid
 * - 'id': route param is numeric ID
 * - 'code': route param is a string code (e.g., order_code)
 * - 'key': route param is a string key (e.g., setting key)
 *
 * Every helper, cleanup, and contract test MUST reference this policy.
 * Do NOT hard-code identifier assumptions in test files.
 */
export type IdentifierType = 'uuid' | 'id' | 'code' | 'key'

export interface EntityPolicy {
  identifier: IdentifierType
  apiPrefix: string           // API path prefix (e.g., '/post', '/education/subjects')
  searchField: string         // Field used for searching (e.g., 'title', 'name', 'email')
  deleteEndpoint?: string     // Override if delete path differs from standard
}

export const ENTITY_POLICIES: Record<string, EntityPolicy> = {
  // Core Module
  user:            { identifier: 'uuid', apiPrefix: '/user',            searchField: 'name' },
  category:        { identifier: 'id',   apiPrefix: '/category',        searchField: 'title' },
  role:            { identifier: 'id',   apiPrefix: '/role',            searchField: 'name' },
  permission:      { identifier: 'id',   apiPrefix: '/permission',      searchField: 'name' },
  setting:         { identifier: 'key',  apiPrefix: '/setting',         searchField: 'key' },
  tag:             { identifier: 'id',   apiPrefix: '/tag',             searchField: 'name' },
  language:        { identifier: 'id',   apiPrefix: '/language',        searchField: 'name' },
  enumerate:       { identifier: 'id',   apiPrefix: '/enumerate',       searchField: 'name' },
  menu:            { identifier: 'id',   apiPrefix: '/menu',            searchField: 'title' },
  widget:          { identifier: 'id',   apiPrefix: '/widget',          searchField: 'name' },
  field:           { identifier: 'id',   apiPrefix: '/field',           searchField: 'name' },
  'meta-attribute':{ identifier: 'id',   apiPrefix: '/meta-attribute',  searchField: 'name' },
  'meta-class':    { identifier: 'id',   apiPrefix: '/meta-class',      searchField: 'name' },
  email:           { identifier: 'id',   apiPrefix: '/email',           searchField: 'subject' },
  'email-template':{ identifier: 'id',   apiPrefix: '/email-template',  searchField: 'name' },
  storage:         { identifier: 'id',   apiPrefix: '/storage',         searchField: 'name' },
  translate:       { identifier: 'id',   apiPrefix: '/translate',       searchField: 'key' },
  slug:            { identifier: 'id',   apiPrefix: '/slug',            searchField: 'slug' },
  workflow:        { identifier: 'id',   apiPrefix: '/workflows',       searchField: 'name' },
  banner:          { identifier: 'id',   apiPrefix: '/banner',          searchField: 'title' },
  calendar:        { identifier: 'id',   apiPrefix: '/calendar',        searchField: 'title' },
  gallery:         { identifier: 'id',   apiPrefix: '/gallery',         searchField: 'title' },

  // Content Module
  post:            { identifier: 'uuid', apiPrefix: '/post',            searchField: 'title' },
  content:         { identifier: 'uuid', apiPrefix: '/content',         searchField: 'title' },

  // Ecommerce Module
  order:           { identifier: 'code', apiPrefix: '/order',           searchField: 'order_code' },
  'customer-profile': { identifier: 'uuid', apiPrefix: '/customer-profile', searchField: 'name' },

  // Product Module
  product:         { identifier: 'id',   apiPrefix: '/product',         searchField: 'title' },
  brand:           { identifier: 'id',   apiPrefix: '/brand',           searchField: 'name' },
  'product-attribute': { identifier: 'id', apiPrefix: '/product-attribute', searchField: 'name' },
  'product-bundle':    { identifier: 'id', apiPrefix: '/product-bundle',    searchField: 'name' },

  // Education Module (all UUID-first)
  'edu-subject':      { identifier: 'uuid', apiPrefix: '/education/subjects',       searchField: 'name' },
  'edu-instructor':   { identifier: 'uuid', apiPrefix: '/education/instructors',    searchField: 'name' },
  'edu-period-class': { identifier: 'uuid', apiPrefix: '/education/period-classes', searchField: 'name' },
  'edu-assessment':   { identifier: 'uuid', apiPrefix: '/education/assessments',    searchField: 'title' },
  'edu-semester':     { identifier: 'id',   apiPrefix: '/education/semesters',      searchField: 'name' },
  'edu-academic-year':{ identifier: 'id',   apiPrefix: '/education/academic-years', searchField: 'name' },
  'edu-research-period': { identifier: 'uuid', apiPrefix: '/education/research-periods', searchField: 'title' },
  'edu-question':     { identifier: 'id',   apiPrefix: '/education/questions',      searchField: 'content' },

  // Real Estate Module (all UUID-first)
  're-project':    { identifier: 'uuid', apiPrefix: '/real-estate/project',  searchField: 'name' },
  're-property':   { identifier: 'uuid', apiPrefix: '/real-estate/property', searchField: 'title' },
  're-investor':   { identifier: 'uuid', apiPrefix: '/real-estate/investor', searchField: 'name' },

  // CMS Management (all UUID-first)
  'cms-domain':    { identifier: 'uuid', apiPrefix: '/cms-management/domains',   searchField: 'domain' },
  'cms-customer':  { identifier: 'uuid', apiPrefix: '/cms-management/customers', searchField: 'name' },

  // Place Module
  place:           { identifier: 'uuid', apiPrefix: '/place',           searchField: 'title' },
  item:            { identifier: 'uuid', apiPrefix: '/item',            searchField: 'title' },
  contact:         { identifier: 'id',   apiPrefix: '/contact',         searchField: 'name' },
  comment:         { identifier: 'id',   apiPrefix: '/comment',         searchField: 'content' },
  province:        { identifier: 'id',   apiPrefix: '/province',        searchField: 'name' },
}

/**
 * Get the identifier policy for an entity.
 * Throws if entity is not in the policy — forces explicit declaration.
 */
export function getPolicy(entity: string): EntityPolicy {
  const policy = ENTITY_POLICIES[entity]
  if (!policy) {
    throw new Error(
      `No identifier policy for entity "${entity}". ` +
      `Add it to config/identifier-policy.ts before writing tests.`
    )
  }
  return policy
}

/**
 * Get all UUID-first entities.
 */
export function getUuidFirstEntities(): string[] {
  return Object.entries(ENTITY_POLICIES)
    .filter(([, p]) => p.identifier === 'uuid')
    .map(([name]) => name)
}
