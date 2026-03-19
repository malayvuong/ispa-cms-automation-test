# Test Strategy

## Purpose

`ispa-cms-automation-test` is a **cross-system verification layer** that exercises real admin UI flows against live backend APIs. It is NOT a unit test suite, NOT a component test suite, and does NOT mock business logic.

This repo catches problems that internal tests in `base-admin` and `ispa-cms` cannot:

| Gap | Why internal tests miss it | How this repo catches it |
|-----|---------------------------|--------------------------|
| Contract drift | Frontend mocks the API shape it *expects* | Real responses from live backend are captured and asserted |
| UUID-first violations | Backend unit tests don't verify routing conventions | Tests navigate to `/update/:uuid` and assert the URL parameter |
| CRUD regressions | Frontend tests mock success; backend tests mock requests | Full create-edit-delete flows hit both systems end-to-end |
| Bulk action failures | Rarely tested with real data volume | Bulk select + action + table refresh verified against real API |
| Validation mismatch | Frontend and backend validation tested independently | Submit invalid data via UI, assert backend error keys match form fields |

## Relationship to Internal Tests

```
ispa-cms (Laravel)          base-admin (Vue)           this repo
─────────────────           ────────────────           ─────────
Pest unit/feature tests     Vitest component tests     Playwright cross-system tests
Test models, services,      Test Vue components,       Test real user flows across
controllers in isolation    stores, composables        both systems simultaneously
Mock HTTP, DB seeding       Mock API responses         No mocking — real API calls
```

This repo is the ONLY place where `base-admin` and `ispa-cms` are tested together as an integrated system.

## Testing Tiers

### Tier 1: Smoke Tests (`tests/smoke/`)

**Purpose:** Verify pages load without errors.

- Navigate to each admin page
- Assert no console errors, no white screens
- Verify key elements are visible (table, form, sidebar)
- Fast, broad coverage — run on every PR

### Tier 2: CRUD Tests (`tests/crud/`)

**Purpose:** Verify create, read, update, delete flows work end-to-end.

- Fill forms, submit, verify success toast and redirect
- Edit existing records, verify form hydration and save
- Delete records, verify removal from table
- One spec per operation per module (e.g., `post.create.spec.ts`)

### Tier 3: Contract Tests (`tests/contracts/`)

**Purpose:** Verify cross-system invariants hold true.

- UUID-first entities return UUIDs in create responses
- Validation error keys match frontend field names
- Paginated list responses follow the standard shape
- Bulk action responses follow the standard shape
- These tests encode rules from `docs/invariants.md`

### Tier 4: Regression Tests (`tests/regressions/`)

**Purpose:** Prevent recurrence of known production bugs.

- Added per-incident, one spec per bug
- Each spec includes a comment linking to the issue tracker
- Never deleted — regressions are permanent guards

## Philosophy

1. **Inventory before tests.** Map every page, route, and API endpoint before writing a single test. The module matrix (`docs/module-matrix.md`) is the source of truth for what exists.

2. **Helpers before specs.** Build reusable screen objects, assertion helpers, and data factories before writing test specs. DRY infrastructure prevents copy-paste drift across 30+ modules.

3. **Contracts before clicks.** Define cross-system invariants (`docs/invariants.md`) before writing click-through tests. Invariants are the rules; tests are the enforcement.

4. **Real data, real APIs.** Never mock backend responses for business logic tests. Network interception captures real payloads for contract assertions, but the backend processes real requests.

5. **Cleanup is mandatory.** Every test that creates data must clean it up. The `e2e-test` prefix and run manifest ensure no orphaned test data pollutes the environment.

6. **Sequential execution.** Tests run with a single worker to avoid data conflicts in the shared environment. Parallelization is a future optimization (see `docs/concurrency-roadmap.md`).
