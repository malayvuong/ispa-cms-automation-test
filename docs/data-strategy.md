# Data Strategy

How test data is created, used, and cleaned up in the cross-system test suite.

---

## Three Data Types

### 1. Seeded Data

Pre-existing records created via API in `beforeAll` hooks using `DataFactory`. Used for list, edit, and delete tests that need a record to already exist.

```typescript
test.beforeAll(async () => {
  const post = await dataFactory.createPost({ title: 'e2e-test Post for Edit' });
  // post is now available for edit/delete tests
});
```

### 2. Generated Data

Runtime data for create-flow tests. Uses `DataFactory` helpers (`uniqueTitle()`, `uniqueSlug()`, `uniqueEmail()`) with the test prefix and timestamp.

```typescript
const title = dataFactory.uniqueTitle('Post'); // "e2e-test Post 1710803456789"
```

### 3. Cleanup-Aware Data

ALL test data — seeded or generated — uses the `e2e-test` prefix for identification. This enables reliable cleanup via prefix-based sweeping.

---

## Naming Convention

All test-created records MUST include the prefix in their primary field:

| Entity | Field | Example |
|--------|-------|---------|
| Post | title | `e2e-test Post 1710803456789` |
| User | name | `e2e-test User 1710803456789` |
| User | email | `e2e-test-1710803456789@test.ispa.io` |
| Post | slug | `e2e-test-post-1710803456789` |
| Category | name | `e2e-test Category 1710803456789` |
| Product | title | `e2e-test Product 1710803456789` |

The prefix `e2e-test` is defined in `data/shared.data.ts` and MUST be used consistently.

---

## Cleanup Strategy

### Per-File Cleanup

After each test file runs, its `afterAll` hook cleans up records created during that file's execution. The `CleanupFixture` tracks created entities via the run manifest.

```typescript
test.afterAll(async () => {
  await cleanup.runFileCleanup();
});
```

### Suite-Level Sweep

After the full suite completes, `global-teardown.ts` performs a sweep of all records matching the `e2e-test` prefix. This catches anything missed by per-file cleanup.

Controlled by the `CLEANUP_AFTER_SUITE` environment variable:
- `CLEANUP_AFTER_SUITE=true` — run the full sweep (default in CI)
- `CLEANUP_AFTER_SUITE=false` — skip sweep (useful for debugging)

### Cleanup Failures

Cleanup failures are **logged but do not fail tests**. A cleanup error should never mask a real test failure. Cleanup issues are reported in the test output for manual investigation.

---

## Test Isolation

### Sequential Execution

Tests run with a **single worker** (`workers: 1` in `playwright.config.ts`) to avoid data conflicts in the shared test environment. Two tests creating posts simultaneously could interfere with each other's list assertions.

### Self-Contained Tests

Each test creates its own data and does not depend on data from other tests. Seeded data for edit/delete operations is created in `beforeAll` of the same file, not shared between files.

```typescript
// Good: self-contained
test.describe('Post Edit', () => {
  let postUuid: string;

  test.beforeAll(async () => {
    const post = await api.createPost({ title: dataFactory.uniqueTitle('Post') });
    postUuid = post.uuid;
  });

  test('can edit post title', async ({ page }) => {
    await page.goto(`/iPanel/post/update/${postUuid}`);
    // ...
  });
});
```

```typescript
// Bad: depends on another test's data
test('can edit post', async ({ page }) => {
  // Assumes post.create.spec.ts ran first and left a record
  await page.goto('/iPanel/post/manage');
  // ...
});
```

---

## Test Account

- **One admin account** with full permissions is used for all tests
- Credentials are stored in `.env.local` (gitignored, never committed)
- The account is pre-seeded in the target test environment
- Auth state is captured once via `tests/auth.setup.ts` and reused across all test projects via storage state

---

## Environment Variables

Defined in `.env.example`, set in `.env.local`:

```env
BASE_URL=http://localhost:5173       # base-admin dev server
API_BASE_URL=http://localhost:8000   # ispa-cms API server
ADMIN_EMAIL=admin@test.ispa.io       # Test admin email
ADMIN_PASSWORD=                      # Test admin password
CLEANUP_AFTER_SUITE=true             # Run global cleanup sweep
```
