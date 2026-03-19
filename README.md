# iSPA CMS Automation Test

Cross-system end-to-end test suite for iSPA CMS. Exercises real admin UI flows against live backend APIs using [Playwright](https://playwright.dev/).

## Prerequisites

- **Node.js** >= 22
- **pnpm** >= 10.24
- Running **iSPA CMS backend** (Laravel API)
- Running **base-admin frontend** (Vue.js admin panel)
- A seeded admin account with full permissions

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Install Playwright browsers
pnpm exec playwright install --with-deps chromium

# 3. Configure environment
cp .env.example .env.local

# 4. Edit .env.local with your local values
#    (see Environment Variables section below)

# 5. Run all tests
pnpm test
```

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `http://localhost:8081` | Admin UI URL (base-admin) |
| `API_BASE_URL` | `http://localhost:8000` | Backend API URL (Laravel) |
| `ADMIN_USERNAME` | `admin` | Admin login email |
| `ADMIN_PASSWORD` | `secret` | Admin login password |
| `ADMIN_AUTH_KEY` | — | Auth key (matches `VITE_APP_ADMIN_AUTH_KEY` in base-admin) |
| `BUILD_VERSION` | `250430` | Cache key for API requests |
| `DOMAIN_SLUG` | `cms-dev.local` | Cookie prefix for domain |
| `TEST_DATA_PREFIX` | `e2e-test` | Prefix for all test-created records |
| `CLEANUP_AFTER_SUITE` | `true` | Auto-delete test data after run |
| `LOW_ROLE_EMAIL` | — | Low-permission account for permission tests |
| `LOW_ROLE_PASSWORD` | — | Low-permission account password |

## Running Tests

### Run All Tests

```bash
pnpm test
```

Runs the full suite: auth setup, then smoke, CRUD, bulk-actions, validations, and contracts.

### Run by Test Tier

```bash
# Tier 1 — Smoke tests (page loads, no console errors)
pnpm test:smoke

# Tier 2 — CRUD tests (create, edit, delete flows)
pnpm test:crud

# Tier 3 — Contract tests (cross-system invariants)
pnpm test:contracts
```

### Run a Single Test File

```bash
pnpm exec playwright test tests/smoke/post.smoke.spec.ts
```

### Run Tests in Headed Mode (See the Browser)

```bash
pnpm exec playwright test --headed
```

### Run Tests with Playwright UI (Interactive Debugging)

```bash
pnpm exec playwright test --ui
```

### View Test Report

```bash
pnpm test:report
```

Opens the HTML report in your browser from the last test run.

### Debug a Failing Test

```bash
# Run with trace viewer
pnpm exec playwright test tests/crud/post.create.spec.ts --trace on

# Then open the trace
pnpm exec playwright show-trace reports/html/trace.zip
```

On failure, traces, videos, and screenshots are automatically saved to `reports/`.

## Project Structure

```
ispa-cms-automation-test/
├── tests/                    # Test suites (organized by tier)
│   ├── auth.setup.ts         # Auth bootstrap — runs first
│   ├── smoke/                # Tier 1: page load verification
│   ├── crud/                 # Tier 2: create/read/update/delete flows
│   ├── contracts/            # Tier 3: cross-system invariants
│   ├── validations/          # Tier 4: form validation rules
│   ├── bulk-actions/         # Bulk select + action + refresh
│   └── regressions/          # Production bug guards
├── screens/                  # Page Object Model (POM)
│   ├── base/                 # Reusable: Table, Form, Modal, Sidebar
│   ├── post/                 # Module-specific: PostTable, PostForm
│   └── login.screen.ts       # Login page
├── fixtures/                 # Test setup, data creation, cleanup
│   ├── module.fixture.ts     # Main fixture (import this in tests)
│   ├── data.factory.ts       # Create test data via API
│   ├── cleanup.fixture.ts    # Two-phase cleanup
│   ├── auth.fixture.ts       # Authentication helpers
│   └── run-manifest.ts       # Track created entities for cleanup
├── helpers/                  # Reusable utilities
│   ├── api-client.ts         # HTTP client (authenticated)
│   ├── wait-helpers.ts       # Wait conditions (table, form, page)
│   ├── ui-assert.ts          # UI assertions (toasts, errors)
│   ├── request-capture.ts    # Network interception
│   ├── response-contract.ts  # API response shape validation
│   ├── validation-assert.ts  # Form validation assertions
│   ├── uuid-invariant.ts     # UUID v4 validation
│   └── failure-reporter.ts   # Debug context on failure
├── data/                     # Test data factories
│   ├── shared.data.ts        # Prefix, RunId, unique generators
│   ├── post.data.ts          # Post payloads
│   ├── category.data.ts      # Category payloads
│   └── user.data.ts          # User payloads
├── config/                   # Policies and endpoint definitions
│   ├── identifier-policy.ts  # Entity identifier types (uuid/id/code/key)
│   └── endpoint-types.ts     # API endpoint definitions
├── docs/                     # Strategy and governance docs
├── .github/workflows/        # CI: PR smoke gate + nightly full suite
├── playwright.config.ts      # Playwright configuration
├── global-teardown.ts        # Post-suite cleanup
└── .env.example              # Environment template
```

## Test Tiers

| Tier | Name | Purpose | When |
|------|------|---------|------|
| 1 | **Smoke** | Pages load, no console errors, API responds | Every PR |
| 2 | **CRUD** | Create, edit, delete flows work end-to-end | Nightly |
| 3 | **Contracts** | Cross-system invariants hold (UUID-first, response shapes) | PR + Nightly |
| 4 | **Validations** | Form validation rules enforced (client + server) | Nightly |
| — | **Bulk Actions** | Multi-select + bulk action + table refresh | Nightly |
| — | **Regressions** | Guards against recurrence of production bugs | Nightly |

## Writing Tests

### Import the Module Fixture

All tests should import from `module.fixture.ts` instead of raw Playwright:

```typescript
import { test, expect } from '../../fixtures/module.fixture'
```

This provides these fixtures automatically:

| Fixture | Type | Purpose |
|---------|------|---------|
| `page` | `Page` | Playwright page (built-in) |
| `api` | `ApiClient` | Pre-authenticated HTTP client |
| `factory` | `DataFactory` | Create test data via API |
| `cleanup` | `Cleanup` | Delete test data after test |
| `capture` | `RequestCapture` | Intercept and assert API calls |
| `table` | `TableScreen` | Table page interactions |
| `form` | `FormScreen` | Form page interactions |
| `modal` | `ModalScreen` | Confirmation dialog interactions |
| `sidebar` | `SidebarScreen` | Navigation menu interactions |

### Smoke Test Example

```typescript
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Post Smoke', () => {
  test('post list page loads', async ({ page, capture }) => {
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/post/manage')
    await WaitHelpers.waitTableLoaded(page)

    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible()

    const listCall = capture.last(/\/post/, 'GET')
    expect(listCall).toBeDefined()
    expect(listCall!.response.status).toBeLessThan(400)

    UiAssert.assertNoErrors(errors)
  })
})
```

### CRUD Test Example

```typescript
import { test, expect } from '../../fixtures/module.fixture'
import { UiAssert } from '../../helpers/ui-assert'
import { postCreateData } from '../../data/post.data'

test.describe('Post Create', () => {
  test('submit valid post creates record', async ({ page, capture }) => {
    const data = postCreateData()

    await page.goto('/iPanel/post/create')

    // Fill title (slug-v3 auto-generates slug)
    const titleInput = page.locator('input[placeholder*="Title" i]').first()
    await titleInput.fill(data.name)
    await page.keyboard.press('Tab')

    // Fill TipTap editor content
    const editor = page.locator('.tiptap, .ProseMirror').first()
    await editor.click()
    await page.keyboard.type('Automated test content')

    // Submit
    const saveBtn = page.locator('button[type="submit"]').first()
    await expect(saveBtn).toBeVisible({ timeout: 5000 })

    const [response] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/post') && r.request().method() === 'POST'),
      saveBtn.click(),
    ])

    expect(response.status()).toBeLessThan(400)
    await UiAssert.assertSuccessToast(page)
  })
})
```

### Creating Test Data via Factory

```typescript
test('edit existing post', async ({ page, factory }) => {
  // Creates a post via API and records it for cleanup
  const post = await factory.createPost()
  const uuid = (post.response as any)?.data?.uuid

  await page.goto(`/iPanel/post/update/${uuid}`)
  // ... edit and assert
})
```

### Using Network Capture for Contract Assertions

```typescript
test('list API returns paginated response', async ({ page, capture }) => {
  await page.goto('/iPanel/post/manage')
  await WaitHelpers.waitTableLoaded(page)

  const call = capture.last(/\/post/, 'GET')
  expect(call).toBeDefined()

  // Assert response shape
  ResponseContract.assertPaginatedList(call!.response.body)
})
```

## Data Management

### Test Data Naming

All test-created records are prefixed with the `TEST_DATA_PREFIX` (default: `e2e-test`):

- Post title: `e2e-test Post 1710803456789`
- User email: `e2e-test-1710803456789@test.ispa.io`
- Slug: `e2e-test-post-1710803456789`

### Cleanup

Test data is cleaned up in two phases:

1. **Manifest-first** — Deletes tracked entities by exact identifier (fast, precise)
2. **Sweep-second** — Searches for remaining `e2e-test` prefixed records (catch-all)

Control cleanup via environment:

```bash
# Enable auto-cleanup (default)
CLEANUP_AFTER_SUITE=true

# Disable for debugging (keeps test data for inspection)
CLEANUP_AFTER_SUITE=false
```

## Page Object Model (POM)

### Table Operations

```typescript
test('table interactions', async ({ page, table }) => {
  await page.goto('/iPanel/post/manage')
  await table.assertRowExists('My Post Title')
  await table.search('search term')
  await table.clickRowEdit('My Post Title')
  await table.selectAll()
  const count = await table.rowCount()
})
```

### Form Operations

```typescript
test('form interactions', async ({ page, form }) => {
  await page.goto('/iPanel/post/create')
  await form.fillByLabel('Title', 'My New Post')
  await form.selectByLabel('Category', 'News')
  await form.toggleByLabel('Published')
  await form.fillEditorByLabel('Content', 'Post body text')
  await form.submit()
})
```

### Modal Operations

```typescript
test('confirm delete', async ({ modal }) => {
  // After clicking delete button...
  await modal.assertVisible()
  await modal.confirm()  // or modal.cancel()
})
```

## CI/CD

### PR Gate (Smoke)

On every pull request to `main`, the smoke and contract tests run automatically (`.github/workflows/smoke.yml`). Timeout: 15 minutes.

### Nightly Full Suite

Runs daily at 2 AM UTC (`.github/workflows/nightly.yml`). Executes all tiers: smoke, CRUD, bulk-actions, validations, contracts. Timeout: 45 minutes.

### Running in CI

Both workflows configure environment from GitHub secrets prefixed with `E2E_`:

```
E2E_BASE_URL, E2E_API_BASE_URL, E2E_ADMIN_USERNAME,
E2E_ADMIN_PASSWORD, E2E_ADMIN_AUTH_KEY, E2E_BUILD_VERSION, E2E_DOMAIN_SLUG
```

## Key Helpers Reference

| Helper | Key Methods |
|--------|-------------|
| `WaitHelpers` | `waitPageReady()`, `waitTableLoaded()`, `waitFormReady()`, `waitSidebarReady()` |
| `UiAssert` | `assertSuccessToast()`, `assertErrorToast()`, `assertRedirect()`, `startCollectingErrors()`, `assertNoErrors()` |
| `ResponseContract` | `assertSuccess()`, `assertPaginatedList()`, `assertValidationError()`, `assertCreateSuccess()`, `assertDeleteSuccess()` |
| `ApiClient` | `get()`, `post()`, `put()`, `delete()`, `login()` |
| `RequestCapture` | `start()`, `stop()`, `last(pattern, method)`, `all()` |

## Covered Modules

Smoke tests exist for these CMS modules:

- Auth, Dashboard
- Post, Category
- User, Permissions
- Order, Product
- Real Estate, Contact
- Education, Media
- CMS Management, Settings

CRUD tests cover: Post (list, create, edit, delete), User (create, edit, delete), Category (CRUD).

## Troubleshooting

### Tests fail at auth setup

- Verify `BASE_URL` points to a running admin UI
- Verify `ADMIN_USERNAME` and `ADMIN_PASSWORD` are correct
- Check that `ADMIN_AUTH_KEY` matches `VITE_APP_ADMIN_AUTH_KEY` in the frontend

### Tests timeout waiting for table/form

- Ensure the backend API (`API_BASE_URL`) is running and accessible
- Check `BUILD_VERSION` matches the deployed frontend version
- Increase timeouts temporarily: `pnpm exec playwright test --timeout 120000`

### Stale test data in the database

```bash
# Run cleanup manually
CLEANUP_AFTER_SUITE=true pnpm exec playwright test --project=auth-setup
```

Or delete records matching the `e2e-test` prefix manually from the database.

### Browser not installed

```bash
pnpm exec playwright install --with-deps chromium
```

### View trace for failed test

Traces are saved automatically on failure. Open them with:

```bash
pnpm exec playwright show-trace <path-to-trace.zip>
```

## Further Reading

Detailed documentation is available in `docs/`:

- [`docs/test-strategy.md`](docs/test-strategy.md) — Testing philosophy and tier system
- [`docs/data-strategy.md`](docs/data-strategy.md) — Data lifecycle, cleanup, isolation
- [`docs/module-matrix.md`](docs/module-matrix.md) — All pages mapped with priority and risk scoring
- [`docs/invariants.md`](docs/invariants.md) — Cross-system rules (UUID-first, validation, CRUD)
- [`docs/selectors-policy.md`](docs/selectors-policy.md) — Selector stability and Ant Design patterns
- [`docs/entity-identifier-policy.md`](docs/entity-identifier-policy.md) — Identifier rules per entity
- [`docs/regression-governance.md`](docs/regression-governance.md) — When and how to add regression tests
- [`docs/concurrency-roadmap.md`](docs/concurrency-roadmap.md) — Path from single-worker to parallel execution
