# Entity Identifier Policy

## Purpose

This document defines the **single source of truth** for which identifier type each iSPA CMS entity uses in its API routes. All test helpers, cleanup utilities, screen objects, and contract assertions MUST derive their identifier behavior from `config/identifier-policy.ts` — never hard-coded in test files.

## Identifier Types

| Type   | Description                          | Example Route Param       |
|--------|--------------------------------------|---------------------------|
| `uuid` | UUID v4 string                       | `/post/{uuid}`            |
| `id`   | Numeric auto-increment ID           | `/category/{id}`          |
| `code` | Business-domain string code          | `/order/{order_code}`     |
| `key`  | String key (settings, config)        | `/setting/{key}`          |

## Rules

1. **Create responses** for `uuid` entities MUST include a `uuid` field in the response payload.
2. **Edit/delete routes** use the entity's identifier type as the route parameter.
3. **Cleanup** uses the identifier type to construct the correct delete endpoint.
4. **Contract tests** (`uuid-first.spec.ts`) validate that all `uuid` entities return UUIDs in create/list responses.

## How to Use

```typescript
import { getPolicy, getUuidFirstEntities } from '@/config/identifier-policy'

// Get policy for a specific entity
const postPolicy = getPolicy('post')
// => { identifier: 'uuid', apiPrefix: '/post', searchField: 'title' }

// Get all UUID-first entities (for contract tests)
const uuidEntities = getUuidFirstEntities()
// => ['user', 'post', 'content', 'customer-profile', 'edu-subject', ...]
```

## Adding a New Entity

1. Add the entity to `ENTITY_POLICIES` in `config/identifier-policy.ts`.
2. Set the correct `identifier` type based on the backend route definition.
3. Set `apiPrefix` to match the API route prefix (e.g., `/education/subjects`).
4. Set `searchField` to the field used for list search/filtering.
5. Optionally set `deleteEndpoint` if the delete path differs from the standard `{apiPrefix}/{identifier}` pattern.

## Entity Summary

### UUID-first Entities
- **Core:** user
- **Content:** post, content
- **Ecommerce:** customer-profile
- **Education:** edu-subject, edu-instructor, edu-period-class, edu-assessment, edu-research-period
- **Real Estate:** re-project, re-property, re-investor
- **CMS Management:** cms-domain, cms-customer
- **Place:** place, item

### ID-based Entities
- **Core:** category, role, permission, tag, language, enumerate, menu, widget, field, meta-attribute, meta-class, email, email-template, storage, translate, slug, workflow, banner, calendar, gallery
- **Product:** product, brand, product-attribute, product-bundle
- **Education:** edu-semester, edu-academic-year, edu-question
- **Place:** contact, comment, province

### Code-based Entities
- **Ecommerce:** order (uses `order_code`)

### Key-based Entities
- **Core:** setting (uses string key)
