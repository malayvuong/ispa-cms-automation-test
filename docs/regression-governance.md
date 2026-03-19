## Regression Governance

### When to Add Regression Tests

1. **Production bug (cross-system)**: If a bug is found where UI and API
   disagree, a regression test MUST be added to `tests/regressions/`.

2. **New module**: Every new admin module MUST have:
   - Smoke test (page loads)
   - Basic create test (if create form exists)
   - Basic edit test (if edit page exists)
   - Delete test (if delete action exists)
   - UUID-first invariant (if uuid-first entity)

3. **New bulk action**: Every new bulk endpoint MUST have a test
   verifying payload shape and UI feedback.

4. **New entity field**: New required fields SHOULD have validation tests.

### Regression Test Naming

File: `tests/regressions/{module}-{bug-id}.spec.ts`

Example: `tests/regressions/post-uuid-missing-on-create.spec.ts`

Each regression test MUST have a comment linking to the original bug report.

### Coverage Targets

| Suite | PR Gate | Nightly | Pre-Release |
|-------|---------|---------|-------------|
| Smoke (incl. permissions) | Yes | Yes | Yes |
| Contract P0 | Yes | Yes | Yes |
| CRUD P0 | No | Yes | Yes |
| CRUD P1 | No | Yes | Yes |
| Bulk Actions | No | Yes | Yes |
| Validations (client) | No | Yes | Yes |
| Validations (server) | Yes | Yes | Yes |
| Regressions | No | Yes | Yes |

### Review Checklist for New Tests

- [ ] Uses `module.fixture.ts` as base (not raw @playwright/test)
- [ ] Uses screen objects (not raw selectors)
- [ ] Uses data factory for test data (not hardcoded)
- [ ] Asserts API contract (not just UI toast)
- [ ] Has cleanup for created data
- [ ] Follows file naming convention
