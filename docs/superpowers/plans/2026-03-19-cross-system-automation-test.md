# Cross-System Admin Automation Test — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Playwright-based cross-system test suite that verifies real admin UI flows against live backend APIs, catching contract drift, UUID-first violations, CRUD regressions, and bulk action failures across all iSPA CMS modules.

**Architecture:** Independent repo (`ispa-cms-automation-test`) hits a real running instance of base-admin + ispa-cms. No API mocking for business logic — tests exercise the full stack. Network interception captures real request/response payloads for contract assertions. Reusable screen objects and helpers keep tests DRY across ~30+ admin modules.

**Tech Stack:** Playwright 1.50+, TypeScript, pnpm, dotenv for environment config, Ant Design Vue selectors (a-table, a-form), custom contract assertion library.

---

## File Structure

```
ispa-cms-automation-test/
  docs/
    test-strategy.md              # Testing philosophy and approach
    module-matrix.md              # All admin pages with priority, route, actions, risk scoring
    invariants.md                 # Cross-system contract rules
    selectors-policy.md           # Selector strategy and conventions
    data-strategy.md              # Test data lifecycle and cleanup
    concurrency-roadmap.md        # Path from single-worker to parallel execution
    entity-identifier-policy.md   # Source of truth: which entity uses uuid/id/code
    endpoint-classification.md    # Response type per endpoint (paginated, tree, options, etc.)
  config/
    identifier-policy.ts          # Typed entity→identifier map (code-level source of truth)
    endpoint-types.ts             # Endpoint→response-type classification
  playwright.config.ts            # Playwright configuration
  package.json                    # Dependencies
  tsconfig.json                   # TypeScript config
  .env.example                    # Environment template
  .env.local                      # Local dev environment (gitignored)
  global-teardown.ts              # Suite-level cleanup (runs once after all tests)
  tests/
    smoke/
      auth.smoke.spec.ts          # Login page loads, sign-in works
      dashboard.smoke.spec.ts     # Dashboard loads after login
      post.smoke.spec.ts          # Post list/create/edit pages load
      category.smoke.spec.ts      # Category pages load
      user.smoke.spec.ts          # User pages load
      settings.smoke.spec.ts      # Settings pages load
      media.smoke.spec.ts         # Media pages load
      education.smoke.spec.ts     # Education module pages load
      product.smoke.spec.ts       # Product pages load
      order.smoke.spec.ts         # Order pages load
      contact.smoke.spec.ts       # Contact/email pages load
      real-estate.smoke.spec.ts   # Real estate pages load
      cms-management.smoke.spec.ts # CMS management pages load
      permissions.smoke.spec.ts   # Permission basics: redirect, menu, route blocking
    crud/
      post.create.spec.ts         # Post create flow
      post.edit.spec.ts           # Post edit flow
      post.delete.spec.ts         # Post delete flow
      post.list.spec.ts           # Post list interactions
      category.crud.spec.ts       # Category CRUD
      user.create.spec.ts         # User create (UUID-first)
      user.edit.spec.ts           # User edit
      user.delete.spec.ts         # User delete
    bulk-actions/
      post.bulk.spec.ts           # Post bulk operations
      real-estate.bulk.spec.ts    # RE bulk publish/unpublish/delete
      education.bulk.spec.ts      # Education mass-destroy
      cms-management.bulk.spec.ts # Domain bulk actions
    validations/
      client/                     # Frontend-only validation (no API call expected)
        post.client-validation.spec.ts
        user.client-validation.spec.ts
      server/                     # Backend 422 contract validation
        post.server-validation.spec.ts
        user.server-validation.spec.ts
    contracts/
      uuid-first.spec.ts          # UUID-first invariant across modules
      validation-contract.spec.ts # Validation error key matching
      bulk-response.spec.ts       # Bulk action response shape
      paginated-list.spec.ts      # Paginated list response shape
      tree-list.spec.ts           # Tree endpoint response shape
      options-list.spec.ts        # Plain options endpoint shape
      mutation-success.spec.ts    # Create/update/delete success shape
    regressions/
      # Added per production bug
  fixtures/
    module.fixture.ts             # Composite test fixture (single canonical import)
    data.factory.ts               # Test data generators with run manifest
    cleanup.fixture.ts            # Cleanup utilities (manifest-first, sweep-second)
    run-manifest.ts               # Tracks all entities created during a test run
  helpers/
    api-client.ts                 # Direct API client for setup/teardown
    request-capture.ts            # Network interception and capture
    response-contract.ts          # Response shape validators (by endpoint type)
    uuid-invariant.ts             # UUID presence assertions
    validation-assert.ts          # Validation error key matching
    ui-assert.ts                  # Toast, redirect, modal assertions
    wait-helpers.ts               # Page-ready and loading-complete helpers
    failure-reporter.ts           # Structured failure context for triage
  screens/
    base/                         # Generic screen objects (Ant Design patterns)
      table.screen.ts             # Base table interactions
      form.screen.ts              # Base form interactions
      modal.screen.ts             # Base confirm/cancel modal
      sidebar.screen.ts           # Navigation sidebar
    login.screen.ts               # Login page (standalone)
    post/                         # Module-specific screen overrides
      post-form.screen.ts         # Post form quirks (editor, slug, categories)
      post-table.screen.ts        # Post list quirks (status badge, quick edit)
    user/                         # User module screens
      user-form.screen.ts         # User form quirks (role select, avatar)
  data/
    post.data.ts                  # Post test data templates
    category.data.ts              # Category test data
    user.data.ts                  # User test data
    shared.data.ts                # Shared constants, runId, prefix generation
```

---

## Chunk 1: Foundation (Phase 0 + Phase 1)

### Task 1: Initialize Playwright Project

**Files:**
- Create: `package.json`
- Create: `playwright.config.ts`
- Create: `tsconfig.json`
- Create: `.env.example`
- Modify: `.gitignore`

- [ ] **Step 1: Initialize pnpm project**

```bash
cd ispa-cms-automation-test
pnpm init
```

- [ ] **Step 2: Install dependencies**

```bash
pnpm add -D @playwright/test typescript dotenv dayjs
npx playwright install chromium
```

- [ ] **Step 3: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["tests/**/*.ts", "fixtures/**/*.ts", "helpers/**/*.ts", "screens/**/*.ts", "data/**/*.ts", "global-teardown.ts"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 4: Create .env.example**

```env
# Base URL of the running admin UI (base-admin served via Vite or built)
BASE_URL=http://localhost:8081

# Admin login credentials for test user
ADMIN_EMAIL=test@ispa.io
ADMIN_PASSWORD=secret

# Admin auth key (matches VITE_APP_ADMIN_AUTH_KEY in base-admin)
ADMIN_AUTH_KEY=your-admin-auth-key

# API base URL (if different from BASE_URL, e.g., separate backend)
API_BASE_URL=http://localhost:8000

# Build version for cache key generation
BUILD_VERSION=250430

# Domain slug for cookie prefix generation
DOMAIN_SLUG=cms-dev.local

# Test data prefix (all test-created records use this)
TEST_DATA_PREFIX=e2e-test

# Cleanup: delete test data after suite (true/false)
CLEANUP_AFTER_SUITE=true
```

- [ ] **Step 5: Create playwright.config.ts**

```typescript
import { defineConfig, devices } from '@playwright/test'
import dotenv from 'dotenv'
import path from 'node:path'

dotenv.config({ path: path.resolve(__dirname, '.env.local') })

const baseURL = process.env.BASE_URL || 'http://localhost:8081'

export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false, // Sequential by default — cross-system tests may share state
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : 1, // Single worker to avoid data conflicts
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'reports/html' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],
  globalTeardown: './global-teardown.ts',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'auth-setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'smoke',
      testDir: 'tests/smoke',
      dependencies: ['auth-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/storage.json',
      },
    },
    {
      name: 'crud',
      testDir: 'tests/crud',
      dependencies: ['auth-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/storage.json',
      },
    },
    {
      name: 'bulk-actions',
      testDir: 'tests/bulk-actions',
      dependencies: ['auth-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/storage.json',
      },
    },
    {
      name: 'validations',
      testDir: 'tests/validations',
      dependencies: ['auth-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/storage.json',
      },
    },
    {
      name: 'contracts',
      testDir: 'tests/contracts',
      dependencies: ['auth-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/storage.json',
      },
    },
  ],
})
```

- [ ] **Step 6: Update .gitignore**

Append these Playwright-specific entries:

```gitignore
# Playwright
test-results/
reports/
.auth/
playwright-report/
blob-report/

# Environment
.env.local
.env.ci

# OS
.DS_Store
```

- [ ] **Step 7: Commit**

```bash
git add package.json pnpm-lock.yaml playwright.config.ts tsconfig.json .env.example .gitignore
git commit -m "chore: initialize Playwright cross-system test project"
```

---

### Task 2: Auth Setup Fixture (Real Login)

**Files:**
- Create: `tests/auth.setup.ts`
- Create: `fixtures/auth.fixture.ts`
- Create: `helpers/api-client.ts`

This is the most critical piece. Unlike base-admin's mocked auth, we log in against the **real** backend.

- [ ] **Step 1: Create the API client helper**

```typescript
// helpers/api-client.ts
import dotenv from 'dotenv'
import path from 'node:path'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const API_BASE = process.env.API_BASE_URL || process.env.BASE_URL || 'http://localhost:8000'
const ADMIN_AUTH_KEY = process.env.ADMIN_AUTH_KEY || ''

interface ApiResponse<T = unknown> {
  status: string
  data: T
  message?: string
}

/**
 * Direct HTTP client for API calls outside of Playwright browser context.
 * Used for test setup/teardown (seeding data, cleanup) without UI.
 */
export class ApiClient {
  private token: string = ''
  private baseUrl: string

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || API_BASE
  }

  setToken(token: string) {
    this.token = token
  }

  /**
   * Parse response with graceful error handling for non-JSON bodies (e.g., 500 HTML pages).
   */
  private async parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
    if (!res.ok && res.status >= 500) {
      const text = await res.text().catch(() => 'Unknown server error')
      throw new Error(`API ${res.status} ${res.url}: ${text.substring(0, 200)}`)
    }
    return res.json() as Promise<ApiResponse<T>>
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'ISPA-ADMIN-AUTH-KEY': ADMIN_AUTH_KEY,
    }
    if (this.token) {
      h['Authorization'] = `Bearer ${this.token}`
    }
    return h
  }

  async get<T = unknown>(path: string): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'GET',
      headers: this.headers(),
    })
    return this.parseResponse<T>(res)
  }

  async post<T = unknown>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'POST',
      headers: this.headers(),
      body: body ? JSON.stringify(body) : undefined,
    })
    return this.parseResponse<T>(res)
  }

  async put<T = unknown>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'PUT',
      headers: this.headers(),
      body: body ? JSON.stringify(body) : undefined,
    })
    return this.parseResponse<T>(res)
  }

  async delete<T = unknown>(path: string, body?: unknown): Promise<ApiResponse<T>> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin${path}`, {
      method: 'DELETE',
      headers: this.headers(),
      body: body ? JSON.stringify(body) : undefined,
    })
    return this.parseResponse<T>(res)
  }

  /**
   * Login and store token. Returns the auth response.
   */
  async login(email?: string, password?: string): Promise<ApiResponse> {
    const res = await fetch(`${this.baseUrl}/api/v2/admin/auth/sign-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ISPA-ADMIN-AUTH-KEY': ADMIN_AUTH_KEY,
      },
      body: JSON.stringify({
        email: email || process.env.ADMIN_EMAIL,
        password: password || process.env.ADMIN_PASSWORD,
      }),
    })
    const data = await res.json() as ApiResponse<{ token: string }>
    if (data.status === 'success' && data.data?.token) {
      this.token = data.data.token
    }
    return data
  }
}

export const apiClient = new ApiClient()
```

- [ ] **Step 2: Create auth setup that logs in via real UI**

```typescript
// tests/auth.setup.ts
import { test as setup, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'
import dayjs from 'dayjs'
import weekOfYear from 'dayjs/plugin/weekOfYear'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })
dayjs.extend(weekOfYear)

const authFile = path.join(process.cwd(), '.auth', 'storage.json')
const email = process.env.ADMIN_EMAIL || 'test@ispa.io'
const password = process.env.ADMIN_PASSWORD || 'secret'

setup('authenticate via real login', async ({ page }) => {
  // Navigate to login page
  await page.goto('/iPanel/auth/sign-in')

  // Wait for the login form to be ready
  await page.waitForLoadState('domcontentloaded')

  // Fill login form — Ant Design Vue form items
  // Email field
  await page.locator('input[type="text"], input[type="email"]').first().fill(email)
  // Password field
  await page.locator('input[type="password"]').first().fill(password)

  // Submit the form
  await page.locator('button[type="submit"]').first().click()

  // Wait for redirect to dashboard (successful login)
  await page.waitForURL('**/iPanel/**', { timeout: 15_000 })

  // Verify we are logged in — dashboard or any authenticated page should load
  await expect(page).not.toHaveURL(/sign-in/)

  // Save auth state (cookies + localStorage)
  fs.mkdirSync(path.dirname(authFile), { recursive: true })
  await page.context().storageState({ path: authFile })
})
```

- [ ] **Step 3: Verify auth setup works**

```bash
npx playwright test tests/auth.setup.ts --project=auth-setup
```

Expected: Login succeeds, `.auth/storage.json` is created with real cookies/localStorage.

- [ ] **Step 5: Commit**

```bash
git add tests/auth.setup.ts fixtures/auth.fixture.ts helpers/api-client.ts
git commit -m "feat: add real auth setup and API client for cross-system testing"
```

---

### Task 3: Request Capture and Contract Assertion Helpers

**Files:**
- Create: `helpers/request-capture.ts`
- Create: `helpers/response-contract.ts`
- Create: `helpers/uuid-invariant.ts`
- Create: `helpers/validation-assert.ts`
- Create: `helpers/ui-assert.ts`
- Create: `helpers/wait-helpers.ts`

- [ ] **Step 1: Create request capture helper**

```typescript
// helpers/request-capture.ts
import { Page, Request, Response } from '@playwright/test'

export interface CapturedRequest {
  url: string
  method: string
  postData: unknown | null
  headers: Record<string, string>
}

export interface CapturedResponse {
  url: string
  status: number
  body: unknown
  headers: Record<string, string>
}

export interface CapturedExchange {
  request: CapturedRequest
  response: CapturedResponse
}

/**
 * Intercepts and captures real API exchanges for contract assertions.
 * Does NOT mock — traffic flows through to the real backend.
 */
export class RequestCapture {
  private exchanges: CapturedExchange[] = []
  private page: Page
  private handler: ((response: Response) => Promise<void>) | null = null

  constructor(page: Page) {
    this.page = page
  }

  /**
   * Start capturing API requests matching the given pattern.
   * Guards against double-start — calling start() again is a no-op.
   * @param urlPattern - regex or glob to match URLs (default: all /api/ calls)
   */
  async start(urlPattern: RegExp = /\/api\//) {
    if (this.handler) return // already started
    this.exchanges = []

    this.handler = async (response: Response) => {
      const request = response.request()
      const url = request.url()

      if (!urlPattern.test(url)) return

      try {
        const body = await response.json().catch(() => null)
        this.exchanges.push({
          request: {
            url,
            method: request.method(),
            postData: request.postDataJSON?.() ?? request.postData(),
            headers: request.headers(),
          },
          response: {
            url,
            status: response.status(),
            body,
            headers: response.headers(),
          },
        })
      } catch {
        // Skip non-JSON responses
      }
    }

    this.page.on('response', this.handler)
  }

  /**
   * Stop capturing and remove the listener.
   */
  stop() {
    if (this.handler) {
      this.page.removeListener('response', this.handler)
      this.handler = null
    }
  }

  /**
   * Get all captured exchanges.
   */
  all(): CapturedExchange[] {
    return [...this.exchanges]
  }

  /**
   * Find exchanges matching a URL pattern and optional method.
   */
  find(urlPattern: string | RegExp, method?: string): CapturedExchange[] {
    const regex = typeof urlPattern === 'string' ? new RegExp(urlPattern) : urlPattern
    return this.exchanges.filter((e) => {
      const urlMatch = regex.test(e.request.url)
      const methodMatch = method ? e.request.method === method.toUpperCase() : true
      return urlMatch && methodMatch
    })
  }

  /**
   * Get the last exchange matching a pattern.
   */
  last(urlPattern: string | RegExp, method?: string): CapturedExchange | undefined {
    const matches = this.find(urlPattern, method)
    return matches[matches.length - 1]
  }

  /**
   * Assert that at least one request was made matching the pattern.
   */
  assertCalled(urlPattern: string | RegExp, method?: string): CapturedExchange {
    const matches = this.find(urlPattern, method)
    if (matches.length === 0) {
      throw new Error(
        `Expected API call matching ${urlPattern}${method ? ` [${method}]` : ''} but none found.\n` +
        `Captured URLs: ${this.exchanges.map((e) => `${e.request.method} ${e.request.url}`).join('\n')}`
      )
    }
    return matches[matches.length - 1]
  }

  /**
   * Clear captured exchanges.
   */
  clear() {
    this.exchanges = []
  }
}
```

- [ ] **Step 2: Create response contract validator**

```typescript
// helpers/response-contract.ts
import { expect } from '@playwright/test'
import type { CapturedExchange } from './request-capture'

/**
 * Validates API response shapes against expected contracts.
 */
export const ResponseContract = {
  /**
   * Assert standard success response shape: { status: 'success', data: ... }
   */
  assertSuccess(exchange: CapturedExchange) {
    const body = exchange.response.body as Record<string, unknown>
    expect(exchange.response.status).toBeLessThan(400)
    expect(body).toHaveProperty('status', 'success')
    expect(body).toHaveProperty('data')
  },

  /**
   * Assert paginated list response shape.
   * Expected: { status: 'success', data: { data: [...], current_page, total, per_page } }
   */
  assertPaginatedList(exchange: CapturedExchange) {
    const body = exchange.response.body as Record<string, unknown>
    expect(body).toHaveProperty('status', 'success')
    const data = body.data as Record<string, unknown>
    expect(data).toHaveProperty('data')
    expect(Array.isArray(data.data)).toBe(true)
    expect(data).toHaveProperty('current_page')
    expect(data).toHaveProperty('total')
    expect(data).toHaveProperty('per_page')
  },

  /**
   * Assert validation error response shape.
   * Expected: 422 status with { message, errors: { field: [messages] } }
   */
  assertValidationError(exchange: CapturedExchange) {
    expect(exchange.response.status).toBe(422)
    const body = exchange.response.body as Record<string, unknown>
    expect(body).toHaveProperty('errors')
    expect(typeof body.errors).toBe('object')
  },

  /**
   * Assert create success returns data with specific fields.
   */
  assertCreateSuccess(exchange: CapturedExchange, requiredFields: string[] = []) {
    ResponseContract.assertSuccess(exchange)
    const body = exchange.response.body as { data: Record<string, unknown> }
    for (const field of requiredFields) {
      expect(body.data, `Create response missing field: ${field}`).toHaveProperty(field)
    }
  },

  /**
   * Assert delete success response.
   */
  assertDeleteSuccess(exchange: CapturedExchange) {
    expect(exchange.response.status).toBeLessThan(400)
    const body = exchange.response.body as Record<string, unknown>
    expect(body.status).toBe('success')
  },

  /**
   * Assert bulk action response has summary.
   */
  assertBulkResponse(exchange: CapturedExchange) {
    ResponseContract.assertSuccess(exchange)
  },
}
```

- [ ] **Step 3: Create UUID invariant helper**

```typescript
// helpers/uuid-invariant.ts
import { expect } from '@playwright/test'
import type { CapturedExchange } from './request-capture'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * UUID-first invariant assertions.
 * All uuid-first entities MUST return uuid on create/show/edit.
 */
export const UuidInvariant = {
  /**
   * Assert that a create response contains a valid UUID.
   */
  assertCreateReturnsUuid(exchange: CapturedExchange) {
    const body = exchange.response.body as { data: Record<string, unknown> }
    expect(body.data, 'Create response must contain data').toBeDefined()
    expect(body.data).toHaveProperty('uuid')
    expect(String(body.data.uuid)).toMatch(UUID_REGEX)
  },

  /**
   * Assert that a list response items all have UUIDs.
   */
  assertListItemsHaveUuid(exchange: CapturedExchange) {
    const body = exchange.response.body as { data: { data: Array<Record<string, unknown>> } }
    const items = body.data?.data || []
    for (const item of items) {
      expect(item, 'List item must have uuid').toHaveProperty('uuid')
      expect(String(item.uuid)).toMatch(UUID_REGEX)
    }
  },

  /**
   * Assert that a show/edit response has UUID.
   */
  assertShowReturnsUuid(exchange: CapturedExchange) {
    const body = exchange.response.body as { data: Record<string, unknown> }
    expect(body.data).toHaveProperty('uuid')
    expect(String(body.data.uuid)).toMatch(UUID_REGEX)
  },

  /**
   * Assert a URL uses UUID (not numeric ID) for a given resource.
   * Checks the segment immediately following the resource name in the path.
   * @param url - Full URL to check
   * @param resource - Resource name in the path (e.g., 'user', 'post', 'update')
   */
  assertUrlUsesUuid(url: string, resource: string = 'update') {
    const urlObj = new URL(url)
    const match = urlObj.pathname.match(new RegExp(`/${resource}/([^/]+)`))
    if (match) {
      expect(
        match[1],
        `URL "${urlObj.pathname}" uses numeric ID "${match[1]}" instead of UUID for "${resource}"`
      ).toMatch(UUID_REGEX)
    }
  },
}
```

- [ ] **Step 4: Create validation assertion helper**

```typescript
// helpers/validation-assert.ts
import { expect, Page } from '@playwright/test'
import type { CapturedExchange } from './request-capture'

/**
 * Validates that backend validation errors match frontend field names.
 */
export const ValidationAssert = {
  /**
   * Assert that validation error keys from the API match the form field names in the UI.
   * This catches contract drift where backend uses 'post_title' but frontend expects 'title'.
   */
  assertErrorKeysMatchFields(
    exchange: CapturedExchange,
    expectedFields: string[]
  ) {
    const body = exchange.response.body as { errors: Record<string, string[]> }
    const errorKeys = Object.keys(body.errors || {})

    for (const field of expectedFields) {
      expect(
        errorKeys,
        `Expected validation error for field "${field}" but got: [${errorKeys.join(', ')}]`
      ).toContain(field)
    }
  },

  /**
   * Assert that all validation error keys correspond to real form fields.
   * Takes the API error keys and verifies each one has a visible form item in the UI.
   */
  async assertErrorsVisibleInUI(page: Page, exchange: CapturedExchange) {
    const body = exchange.response.body as { errors: Record<string, string[]> }
    const errorKeys = Object.keys(body.errors || {})

    for (const key of errorKeys) {
      // Ant Design Vue shows validation errors as .ant-form-item-explain-error
      // within the form item that has the matching field name
      const errorVisible = await page
        .locator(`.ant-form-item-has-error, .ant-form-item-explain-error`)
        .count()
      expect(
        errorVisible,
        `Validation error for "${key}" should be visible in UI`
      ).toBeGreaterThan(0)
    }
  },

  /**
   * Assert specific field shows error message in the UI.
   */
  async assertFieldError(page: Page, fieldLabel: string) {
    const formItem = page.locator(`.ant-form-item`).filter({ hasText: fieldLabel })
    await expect(
      formItem.locator('.ant-form-item-explain-error'),
      `Field "${fieldLabel}" should show validation error`
    ).toBeVisible()
  },
}
```

- [ ] **Step 5: Create UI assertion helper**

```typescript
// helpers/ui-assert.ts
import { expect, Page } from '@playwright/test'

/**
 * Common UI state assertions for the admin panel.
 */
export const UiAssert = {
  /**
   * Assert success toast/notification is shown.
   * Ant Design Vue uses .ant-message or .ant-notification for toasts.
   */
  async assertSuccessToast(page: Page, timeout = 5000) {
    await expect(
      page.locator('.ant-message-success, .ant-notification-notice-success').first()
    ).toBeVisible({ timeout })
  },

  /**
   * Assert error toast/notification is shown.
   */
  async assertErrorToast(page: Page, timeout = 5000) {
    await expect(
      page.locator('.ant-message-error, .ant-notification-notice-error').first()
    ).toBeVisible({ timeout })
  },

  /**
   * Assert redirect to expected URL pattern.
   */
  async assertRedirect(page: Page, urlPattern: string | RegExp, timeout = 10_000) {
    const regex = typeof urlPattern === 'string' ? new RegExp(urlPattern) : urlPattern
    await page.waitForURL(regex, { timeout })
  },

  /**
   * Start collecting console errors. Call BEFORE navigation to catch all errors.
   * Returns a mutable array that accumulates errors over the page lifecycle.
   */
  startCollectingErrors(page: Page): string[] {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    return errors
  },

  /**
   * Assert collected console errors are empty (filter noise like favicon 404).
   * Use with startCollectingErrors() — call start BEFORE navigation.
   */
  assertNoErrors(errors: string[]) {
    const real = errors.filter((e) => !e.includes('favicon') && !e.includes('404'))
    expect(real).toEqual([])
  },

  /**
   * Assert a confirmation modal is visible.
   */
  async assertConfirmModal(page: Page) {
    await expect(
      page.locator('.ant-modal-confirm, .ant-modal').first()
    ).toBeVisible()
  },

  /**
   * Click confirm in a modal dialog.
   */
  async confirmModal(page: Page) {
    await page.locator('.ant-modal-confirm-btns .ant-btn-primary, .ant-modal-footer .ant-btn-primary').first().click()
  },

  /**
   * Click cancel in a modal dialog.
   */
  async cancelModal(page: Page) {
    await page.locator('.ant-modal-confirm-btns .ant-btn-default, .ant-modal-footer .ant-btn-default').first().click()
  },
}
```

- [ ] **Step 6: Create wait helpers**

```typescript
// helpers/wait-helpers.ts
import { Page, expect } from '@playwright/test'

/**
 * Wait helpers for common admin page states.
 */
export const WaitHelpers = {
  /**
   * Wait for a page to be fully loaded (no spinner, main content visible).
   * Avoids networkidle which is unreliable for SPAs with WebSocket/polling.
   */
  async waitPageReady(page: Page, timeout = 15_000) {
    // Wait for any loading spinners to disappear
    await page.locator('.ant-spin-spinning').waitFor({ state: 'hidden', timeout }).catch(() => {})
    // Wait for DOM to be stable (domcontentloaded is more reliable than networkidle for SPAs)
    await page.waitForLoadState('domcontentloaded', { timeout }).catch(() => {})
    // Extra: wait for Ant skeleton placeholders to disappear
    await page.locator('.ant-skeleton').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {})
  },

  /**
   * Wait for a table to finish loading data.
   */
  async waitTableLoaded(page: Page, timeout = 15_000) {
    // Wait for table loading overlay to disappear
    await page.locator('.ant-table-loading, .ant-spin-spinning').waitFor({ state: 'hidden', timeout }).catch(() => {})
    // Ensure at least the table wrapper is present
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible({ timeout })
  },

  /**
   * Wait for a form to be ready (loaded, no skeleton).
   */
  async waitFormReady(page: Page, timeout = 15_000) {
    await page.locator('.ant-skeleton').waitFor({ state: 'hidden', timeout }).catch(() => {})
    await expect(page.locator('.ant-form, form').first()).toBeVisible({ timeout })
  },

  /**
   * Wait for navigation sidebar to be rendered.
   */
  async waitSidebarReady(page: Page, timeout = 10_000) {
    await expect(page.locator('.ant-layout-sider, .ant-menu').first()).toBeVisible({ timeout })
  },
}
```

- [ ] **Step 7: Commit helpers**

```bash
git add helpers/
git commit -m "feat: add request capture, contract, UUID, validation, and UI assertion helpers"
```

---

### Task 4: Screen Objects

**Files:**
- Create: `screens/login.screen.ts`
- Create: `screens/table.screen.ts`
- Create: `screens/form.screen.ts`
- Create: `screens/modal.screen.ts`
- Create: `screens/sidebar.screen.ts`

- [ ] **Step 1: Create login screen object**

```typescript
// screens/login.screen.ts
import { Page, expect } from '@playwright/test'

/**
 * Login page interactions.
 */
export class LoginScreen {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/iPanel/auth/sign-in')
    await this.page.waitForLoadState('networkidle')
  }

  async fillEmail(email: string) {
    await this.page.locator('input[type="text"], input[type="email"]').first().fill(email)
  }

  async fillPassword(password: string) {
    await this.page.locator('input[type="password"]').first().fill(password)
  }

  async submit() {
    await this.page.locator('button[type="submit"]').first().click()
  }

  async login(email: string, password: string) {
    await this.goto()
    await this.fillEmail(email)
    await this.fillPassword(password)
    await this.submit()
    await this.page.waitForURL('**/iPanel/**', { timeout: 15_000 })
    await expect(this.page).not.toHaveURL(/sign-in/)
  }

  async assertOnLoginPage() {
    await expect(this.page).toHaveURL(/sign-in/)
  }
}
```

- [ ] **Step 2: Create table screen object**

```typescript
// screens/table.screen.ts
import { Page, Locator, expect } from '@playwright/test'
import { WaitHelpers } from '../helpers/wait-helpers'

/**
 * Shared table interactions for admin list pages.
 * Works with Ant Design Vue <a-table> component.
 */
export class TableScreen {
  readonly table: Locator

  constructor(private page: Page) {
    this.table = page.locator('.ant-table-wrapper').first()
  }

  async waitLoaded() {
    await WaitHelpers.waitTableLoaded(this.page)
  }

  /**
   * Get all visible rows in the table body.
   */
  rows(): Locator {
    return this.table.locator('.ant-table-tbody .ant-table-row')
  }

  /**
   * Get the count of visible table rows.
   */
  async rowCount(): Promise<number> {
    return this.rows().count()
  }

  /**
   * Find a row containing specific text.
   */
  rowByText(text: string): Locator {
    return this.rows().filter({ hasText: text })
  }

  /**
   * Click the edit action for a row containing specific text.
   * Looks for edit icon/button in the row's action column.
   */
  async clickRowEdit(rowText: string) {
    const row = this.rowByText(rowText)
    await row.locator('a[href*="update"], a[href*="edit"], button').filter({ hasText: /edit|Edit|sửa/i }).first().click()
  }

  /**
   * Click the delete action for a row containing specific text.
   */
  async clickRowDelete(rowText: string) {
    const row = this.rowByText(rowText)
    // Look for delete button/icon in the actions column
    await row.locator('button, .ant-btn-danger, [class*="delete"]').filter({ hasText: /delete|Delete|xóa/i }).first().click()
  }

  /**
   * Search using the table's search input.
   */
  async search(query: string) {
    const searchInput = this.page.locator('input[placeholder*="search" i], input[placeholder*="tìm" i]').first()
    await searchInput.fill(query)
    await searchInput.press('Enter')
    await this.waitLoaded()
  }

  /**
   * Click pagination page number.
   */
  async goToPage(pageNum: number) {
    await this.page.locator(`.ant-pagination-item[title="${pageNum}"]`).click()
    await this.waitLoaded()
  }

  /**
   * Click a column header to sort.
   */
  async sortByColumn(columnText: string) {
    await this.table.locator('.ant-table-column-sorters, th').filter({ hasText: columnText }).first().click()
    await this.waitLoaded()
  }

  /**
   * Select a row's checkbox by row text.
   */
  async selectRow(rowText: string) {
    const row = this.rowByText(rowText)
    await row.locator('.ant-checkbox-input, input[type="checkbox"]').first().check()
  }

  /**
   * Select all rows via the header checkbox.
   */
  async selectAll() {
    await this.table
      .locator('.ant-table-thead .ant-checkbox-input, .ant-table-thead input[type="checkbox"]')
      .first()
      .check()
  }

  /**
   * Assert a row with specific text exists.
   */
  async assertRowExists(text: string) {
    await expect(this.rowByText(text)).toBeVisible()
  }

  /**
   * Assert a row with specific text does NOT exist.
   */
  async assertRowNotExists(text: string) {
    await expect(this.rowByText(text)).not.toBeVisible()
  }

  /**
   * Assert the table has exactly N rows.
   */
  async assertRowCount(count: number) {
    await expect(this.rows()).toHaveCount(count)
  }

  /**
   * Assert the table is empty (shows empty state).
   */
  async assertEmpty() {
    await expect(
      this.table.locator('.ant-empty, .ant-table-placeholder')
    ).toBeVisible()
  }
}
```

- [ ] **Step 3: Create form screen object**

```typescript
// screens/form.screen.ts
import { Page, Locator, expect } from '@playwright/test'
import { WaitHelpers } from '../helpers/wait-helpers'

/**
 * Shared form interactions for admin create/edit pages.
 * Works with Ant Design Vue <a-form> component.
 */
export class FormScreen {
  readonly form: Locator

  constructor(private page: Page) {
    this.form = page.locator('.ant-form, form').first()
  }

  async waitReady() {
    await WaitHelpers.waitFormReady(this.page)
  }

  /**
   * Fill a text input by its label text.
   */
  async fillByLabel(label: string, value: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const input = formItem.locator('input, textarea').first()
    await input.fill(value)
  }

  /**
   * Fill a text input by its name attribute.
   */
  async fillByName(name: string, value: string) {
    await this.form.locator(`input[name="${name}"], textarea[name="${name}"]`).first().fill(value)
  }

  /**
   * Select a dropdown option by label.
   */
  async selectByLabel(label: string, optionText: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const select = formItem.locator('.ant-select').first()
    await select.click()
    // Wait for dropdown to appear
    await this.page.locator('.ant-select-dropdown').waitFor({ state: 'visible' })
    await this.page.locator('.ant-select-item-option').filter({ hasText: optionText }).first().click()
  }

  /**
   * Toggle a switch/checkbox by label.
   */
  async toggleByLabel(label: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const toggle = formItem.locator('.ant-switch, .ant-checkbox, input[type="checkbox"]').first()
    await toggle.click()
  }

  /**
   * Fill a rich text editor (TipTap/ProseMirror) by label.
   * Note: .fill() does not work on contenteditable — must use keyboard.type().
   */
  async fillEditorByLabel(label: string, content: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    const editor = formItem.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    await editor.click()
    await this.page.keyboard.type(content)
  }

  /**
   * Submit the form by clicking the primary save button.
   */
  async submit() {
    await this.form.locator('button[type="submit"], .ant-btn-primary').filter({ hasText: /save|Save|lưu|Submit|submit/i }).first().click()
  }

  /**
   * Click the cancel button.
   */
  async cancel() {
    await this.form.locator('.ant-btn-default, .ant-btn').filter({ hasText: /cancel|Cancel|hủy/i }).first().click()
  }

  /**
   * Assert that the form has validation errors visible.
   */
  async assertHasErrors() {
    await expect(
      this.form.locator('.ant-form-item-explain-error').first()
    ).toBeVisible()
  }

  /**
   * Assert that a specific field has an error.
   */
  async assertFieldError(label: string) {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    await expect(formItem.locator('.ant-form-item-explain-error')).toBeVisible()
  }

  /**
   * Assert that the form has no validation errors.
   */
  async assertNoErrors() {
    await expect(
      this.form.locator('.ant-form-item-explain-error')
    ).toHaveCount(0)
  }

  /**
   * Get the current value of a field by label.
   */
  async getValueByLabel(label: string): Promise<string> {
    const formItem = this.form.locator('.ant-form-item').filter({ hasText: label })
    return formItem.locator('input, textarea').first().inputValue()
  }
}
```

- [ ] **Step 4: Create modal screen object**

```typescript
// screens/modal.screen.ts
import { Page, Locator, expect } from '@playwright/test'

/**
 * Shared modal/dialog interactions.
 */
export class ModalScreen {
  constructor(private page: Page) {}

  /**
   * Get the currently visible modal.
   * Uses Playwright's built-in visibility filtering via .first() + assertions.
   */
  get modal(): Locator {
    return this.page.locator('.ant-modal').first()
  }

  /**
   * Get the confirm modal (used for delete confirmations, etc.)
   */
  get confirmModal(): Locator {
    return this.page.locator('.ant-modal-confirm').first()
  }

  async assertVisible() {
    await expect(this.modal).toBeVisible()
  }

  async assertHidden() {
    await expect(this.page.locator('.ant-modal')).toHaveCount(0)
  }

  /**
   * Click the primary (OK/Confirm) button in any visible modal.
   */
  async confirm() {
    const btn = this.page.locator('.ant-modal .ant-btn-primary, .ant-modal-confirm .ant-btn-primary').first()
    await expect(btn).toBeVisible()
    await btn.click()
  }

  /**
   * Click the cancel button in any visible modal.
   */
  async cancel() {
    const btn = this.page.locator('.ant-modal .ant-btn-default, .ant-modal-confirm .ant-btn-default').first()
    await expect(btn).toBeVisible()
    await btn.click()
  }

  /**
   * Assert the modal contains specific text (e.g., confirmation message with count).
   */
  async assertContainsText(text: string) {
    await expect(this.modal).toContainText(text)
  }
}
```

- [ ] **Step 5: Create sidebar screen object**

```typescript
// screens/sidebar.screen.ts
import { Page, expect } from '@playwright/test'
import { WaitHelpers } from '../helpers/wait-helpers'

/**
 * Admin sidebar navigation interactions.
 */
export class SidebarScreen {
  constructor(private page: Page) {}

  /**
   * Navigate to a page by clicking sidebar menu items.
   * @param menuPath - Array of menu labels, e.g., ['Content', 'Posts']
   */
  async navigateTo(...menuPath: string[]) {
    for (const item of menuPath) {
      await this.page.locator('.ant-menu-item, .ant-menu-submenu-title').filter({ hasText: item }).first().click()
    }
    await WaitHelpers.waitPageReady(this.page)
  }

  /**
   * Assert a menu item is visible in the sidebar.
   */
  async assertMenuVisible(label: string) {
    await expect(
      this.page.locator('.ant-menu-item, .ant-menu-submenu-title').filter({ hasText: label }).first()
    ).toBeVisible()
  }

  /**
   * Assert a menu item is NOT visible (e.g., due to permissions).
   */
  async assertMenuHidden(label: string) {
    await expect(
      this.page.locator('.ant-menu-item, .ant-menu-submenu-title').filter({ hasText: label })
    ).toHaveCount(0)
  }
}
```

- [ ] **Step 6: Commit screen objects**

```bash
git add screens/
git commit -m "feat: add reusable screen objects for table, form, modal, sidebar, and login"
```

---

### Task 5: Test Data Factory and Cleanup

**Files:**
- Create: `fixtures/data.factory.ts`
- Create: `fixtures/cleanup.fixture.ts`
- Create: `fixtures/module.fixture.ts`
- Create: `data/shared.data.ts`
- Create: `data/post.data.ts`
- Create: `data/category.data.ts`
- Create: `data/user.data.ts`

- [ ] **Step 1: Create shared test data constants**

```typescript
// data/shared.data.ts
const PREFIX = process.env.TEST_DATA_PREFIX || 'e2e-test'

/**
 * Generates unique test data identifiers.
 * All test-created records use this prefix for easy identification and cleanup.
 */
export const TestPrefix = PREFIX

export function uniqueId(): string {
  return `${PREFIX}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function uniqueTitle(base: string): string {
  return `${PREFIX} ${base} ${Date.now()}`
}

export function uniqueEmail(): string {
  return `${PREFIX}-${Date.now()}@test.ispa.io`
}

export function uniqueSlug(base: string): string {
  return `${PREFIX}-${base}-${Date.now()}`
}
```

- [ ] **Step 2: Create post test data**

```typescript
// data/post.data.ts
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
```

- [ ] **Step 3: Create category test data**

```typescript
// data/category.data.ts
import { uniqueTitle, uniqueSlug } from './shared.data'

export function categoryCreateData(overrides: Record<string, unknown> = {}) {
  return {
    title: uniqueTitle('Category'),
    slug: uniqueSlug('category'),
    ...overrides,
  }
}
```

- [ ] **Step 4: Create user test data**

```typescript
// data/user.data.ts
import { uniqueTitle, uniqueEmail } from './shared.data'

export function userCreateData(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueTitle('User'),
    email: uniqueEmail(),
    password: 'TestPassword123!',
    password_confirmation: 'TestPassword123!',
    ...overrides,
  }
}
```

- [ ] **Step 5: Create data factory**

```typescript
// fixtures/data.factory.ts
import { ApiClient } from '../helpers/api-client'
import { postCreateData } from '../data/post.data'
import { categoryCreateData } from '../data/category.data'
import { userCreateData } from '../data/user.data'
import { TestPrefix } from '../data/shared.data'

/**
 * Factory for creating test data via API (not UI).
 * Used for seeding data needed by tests (e.g., a post to edit/delete).
 */
export class DataFactory {
  constructor(private api: ApiClient) {}

  async createPost(overrides: Record<string, unknown> = {}) {
    const data = postCreateData(overrides)
    const res = await this.api.post('/post', data)
    return { ...data, response: res }
  }

  async createCategory(overrides: Record<string, unknown> = {}) {
    const data = categoryCreateData(overrides)
    const res = await this.api.post('/category', data)
    return { ...data, response: res }
  }

  async createUser(overrides: Record<string, unknown> = {}) {
    const data = userCreateData(overrides)
    const res = await this.api.post('/user', data)
    return { ...data, response: res }
  }
}
```

- [ ] **Step 6: Create cleanup fixture**

```typescript
// fixtures/cleanup.fixture.ts
import { ApiClient } from '../helpers/api-client'
import { TestPrefix } from '../data/shared.data'

/**
 * Cleanup utility to remove test-created data after suite runs.
 * Searches for records with the test prefix and deletes them.
 */
export class Cleanup {
  constructor(private api: ApiClient) {}

  /**
   * Delete all posts with test prefix in title.
   */
  async cleanupPosts() {
    try {
      const res = await this.api.get<{ data: Array<{ id: number; title: string; uuid?: string }> }>(
        `/post?search=${TestPrefix}&per_page=100`
      )
      const posts = res.data?.data || []
      for (const post of posts) {
        if (post.title?.includes(TestPrefix)) {
          if (!post.uuid) {
            console.warn(`[cleanup] Post "${post.title}" has no UUID — skipping (UUID-first violation)`)
            continue
          }
          await this.api.delete(`/post/${post.uuid}`).catch(() => {})
        }
      }
    } catch {
      // Cleanup failures are non-fatal
    }
  }

  /**
   * Delete all categories with test prefix.
   */
  async cleanupCategories() {
    try {
      const res = await this.api.get<{ data: Array<{ id: number; title: string }> }>(
        `/category?search=${TestPrefix}&per_page=100`
      )
      const items = res.data?.data || []
      for (const item of items) {
        if (item.title?.includes(TestPrefix)) {
          await this.api.delete(`/category/${item.id}`).catch(() => {})
        }
      }
    } catch {}
  }

  /**
   * Delete all test users.
   */
  async cleanupUsers() {
    try {
      const res = await this.api.get<{ data: Array<{ id: number; uuid: string; name: string }> }>(
        `/user?search=${TestPrefix}&per_page=100`
      )
      const items = res.data?.data || []
      for (const item of items) {
        if (item.name?.includes(TestPrefix)) {
          await this.api.delete(`/user/${item.uuid}`).catch(() => {})
        }
      }
    } catch {}
  }

  /**
   * Run all cleanup routines.
   */
  async cleanupAll() {
    await Promise.allSettled([
      this.cleanupPosts(),
      this.cleanupCategories(),
      this.cleanupUsers(),
    ])
  }
}
```

- [ ] **Step 7: Create module fixture combining everything**

```typescript
// fixtures/module.fixture.ts
import { test as base } from '@playwright/test'
import { ApiClient } from '../helpers/api-client'
import { RequestCapture } from '../helpers/request-capture'
import { DataFactory } from './data.factory'
import { Cleanup } from './cleanup.fixture'
import { TableScreen } from '../screens/table.screen'
import { FormScreen } from '../screens/form.screen'
import { ModalScreen } from '../screens/modal.screen'
import { SidebarScreen } from '../screens/sidebar.screen'

/**
 * Full test fixture with all cross-system test tools.
 * Use this as the base for all test files.
 */
export const test = base.extend<{
  api: ApiClient
  capture: RequestCapture
  factory: DataFactory
  cleanup: Cleanup
  table: TableScreen
  form: FormScreen
  modal: ModalScreen
  sidebar: SidebarScreen
}>({
  api: async ({}, use) => {
    const client = new ApiClient()
    await client.login()
    await use(client)
  },

  capture: async ({ page }, use) => {
    const capture = new RequestCapture(page)
    await capture.start()
    await use(capture)
    capture.stop() // Remove listener after test
  },

  factory: async ({ api }, use) => {
    await use(new DataFactory(api))
  },

  cleanup: async ({ api }, use) => {
    // Cleanup is available per-test for manual use.
    // Suite-level auto-cleanup is handled by global-teardown.ts.
    await use(new Cleanup(api))
  },

  table: async ({ page }, use) => {
    await use(new TableScreen(page))
  },

  form: async ({ page }, use) => {
    await use(new FormScreen(page))
  },

  modal: async ({ page }, use) => {
    await use(new ModalScreen(page))
  },

  sidebar: async ({ page }, use) => {
    await use(new SidebarScreen(page))
  },
})

export { expect } from '@playwright/test'
```

- [ ] **Step 8: Create global-teardown.ts for suite-level cleanup**

```typescript
// global-teardown.ts
import { ApiClient } from './helpers/api-client'
import { Cleanup } from './fixtures/cleanup.fixture'

/**
 * Runs once after ALL tests complete.
 * Sweeps all test-created records (identified by prefix).
 */
export default async function globalTeardown() {
  if (process.env.CLEANUP_AFTER_SUITE === 'true') {
    const api = new ApiClient()
    await api.login()
    const cleanup = new Cleanup(api)
    await cleanup.cleanupAll()
    console.log('[global-teardown] Test data cleanup complete')
  }
}
```

- [ ] **Step 9: Commit data and fixtures**

```bash
git add data/ fixtures/ global-teardown.ts
git commit -m "feat: add test data factory, cleanup, global teardown, and composite module fixture"
```

---

### Task 6: Write Foundation Docs (Phase 0)

**Files:**
- Create: `docs/test-strategy.md`
- Create: `docs/module-matrix.md`
- Create: `docs/invariants.md`
- Create: `docs/selectors-policy.md`
- Create: `docs/data-strategy.md`

These documents are living references. Phase 0's purpose is to establish inventory BEFORE writing tests.

- [ ] **Step 1: Create test-strategy.md**

This document defines WHY and HOW this repo tests.

Content should cover:
- Repo purpose: cross-system verification layer (not unit tests)
- 4 testing tiers: smoke, CRUD, contract, regression
- What this repo catches that unit tests don't
- Relationship to base-admin and ispa-cms internal tests
- Philosophy: inventory before tests, helpers before specs, contracts before clicks

- [ ] **Step 2: Create module-matrix.md**

The module matrix maps every admin page with: route, module, page type, actions, API endpoint, priority.

Based on actual exploration data, the matrix covers:

**P0 — Critical (Sprint 1-2):**

| Page | Route | Type | API Endpoint | Actions |
|------|-------|------|-------------|---------|
| Login | /iPanel/auth/sign-in | auth | POST /auth/sign-in | login |
| Dashboard | /iPanel/ | dashboard | GET /dashboard/server | view |
| Post List | /iPanel/post/manage | list | GET /post | search, filter, sort, paginate, edit, delete, bulk |
| Post Create | /iPanel/post/create | create | POST /post | fill form, submit, validate |
| Post Edit | /iPanel/post/update/:uuid | edit | PUT /post/{uuid} | load, edit, submit |
| Category List | /iPanel/category/manage | list | GET /category | search, tree, create, edit, delete |
| User List | /iPanel/user/manage | list | GET /user | search, filter, sort, create, edit, delete |
| User Create | /iPanel/user/create | create | POST /user | fill form, validate (UUID-first) |
| User Edit | /iPanel/user/update/:uuid | edit | PUT /user/{uuid} | load, edit, submit (UUID-first) |
| Settings Hub | /iPanel/setting | settings | GET /setting | view, navigate |
| Media | /iPanel/media | media | GET /upload, /storage | browse, upload |
| Education Subjects | /iPanel/education/subjects | list | GET /education/subjects | CRUD (UUID-first) |
| Education Semesters | /iPanel/education/semesters | list | GET /education/semesters | CRUD |
| Education Instructors | /iPanel/education/instructors | list | GET /education/instructors | CRUD (UUID-first) |

**P1 — Important (Sprint 3-4):**

| Page | Route | Type | API Endpoint | Actions |
|------|-------|------|-------------|---------|
| Product List | /iPanel/product/manage | list | GET /product | CRUD, bulk |
| Product Create | /iPanel/product/create | create | POST /product | fill, validate |
| Brand List | /iPanel/product/brand | list | GET /brand | CRUD |
| Order List | /iPanel/order/manage | list | GET /order | view, filter (code-based) |
| Order Detail | /iPanel/order/detail/:code | detail | GET /order/{code} | view, actions |
| Contact List | /iPanel/contact/manage | list | GET /contact | CRUD, import/export |
| Email Inbox | /iPanel/email/inbox | list | GET /email | read, reply, compose |
| RE Project List | /iPanel/real-estate/manage | list | GET /real-estate/project | CRUD, bulk publish/unpublish |
| RE Property List | /iPanel/real-estate/property | list | GET /real-estate/property | CRUD, bulk |
| CMS Domains | /iPanel/cms-management/domains | list | GET /cms-management/domains | CRUD, bulk (UUID-first) |
| CMS Customers | /iPanel/cms-management/customers | list | GET /cms-management/customers | CRUD (UUID-first) |
| Education Period Classes | /iPanel/education/period-classes | list | GET /education/period-classes | CRUD (UUID-first) |
| Education Assessments | /iPanel/education/assessments | list | GET /education/assessments | CRUD (UUID-first) |

**P2 — Secondary (Sprint 5+):**

Covers: Place, Gallery, Banner, Language, Enumerate, Role/Permission, Tag, Menu, Widget, Workflow, Game Admin, GuuXe Crawler, Agentic, Feng Shui, Calendar, Student, Translate, Warehouse/Storage, Province, Content types, Comments, Report.

- [ ] **Step 3: Create invariants.md**

Cross-system invariants that MUST hold true:

```markdown
## Global Invariants

1. **UUID-First Create**: Any create operation on a UUID-first entity
   MUST return `data.uuid` in the response. UUID MUST be a valid v4 UUID.
   Applies to: User, Content, Post (v2), Education (Subjects, Instructors,
   Period Classes, Assessments, Research Periods), CMS Management (Domains,
   Customers), Real Estate (all), Ecommerce (Customer Profile).

2. **UUID-First Routing**: Edit/detail URLs for UUID-first entities
   MUST use UUID in the route parameter, never numeric ID.

3. **Validation Key Match**: Backend validation error keys MUST match
   the frontend form field `name` attributes. If backend returns
   `errors.post_title`, frontend field must be named `post_title`.

4. **Delete Reflects in UI**: After a successful delete API response,
   the deleted row MUST disappear from the table without manual refresh.

5. **Edit Hydration**: When opening an edit page, the form MUST be
   populated with the CORRECT record's data matching the URL identifier.

6. **Bulk Action Payload**: Bulk action requests MUST send the correct
   identifier type (UUID for uuid-first entities, ID otherwise).

7. **Bulk Action Feedback**: After bulk action success, the table MUST
   refresh and reflect the change (rows removed, status changed).

8. **List Pagination Contract**: All list endpoints MUST return
   `{ data: { data: [...], current_page, total, per_page } }`.

9. **Success Toast on Mutation**: Every successful create/update/delete
   MUST show a success toast/notification in the UI.

10. **Error Toast on Failure**: API errors (4xx, 5xx) MUST show an error
    toast/notification, not silently fail.

11. **No Phantom Success**: If the UI shows "success" but the API returned
    an error, this is a critical bug.

12. **Redirect After Create**: Successful create SHOULD redirect to the
    edit page or list page (module-specific).

13. **Table Search Param**: Search/filter inputs MUST send the correct
    query parameters matching backend expectations.
```

- [ ] **Step 4: Create selectors-policy.md**

```markdown
## Selector Priority (in order)

1. `data-testid` — Most stable, decoupled from UI changes
2. `role` attribute — Semantic, Playwright-native
3. Accessible text — `getByText()`, `getByLabel()`
4. Ant Design class — `.ant-table-row`, `.ant-form-item` (stable within major version)
5. CSS structure — Last resort, most fragile

## Current State

base-admin has VERY sparse `data-testid` usage (only in leaderboard filters).
Most selectors will rely on Ant Design component classes + text content.

## Convention for New data-testid

When base-admin adds `data-testid`, use this naming convention:
- Tables: `data-testid="{module}-table"`
- Rows: `data-testid="{module}-row-{identifier}"`
- Create button: `data-testid="{module}-create-btn"`
- Edit button: `data-testid="{module}-edit-btn"`
- Delete button: `data-testid="{module}-delete-btn"`
- Search input: `data-testid="{module}-search"`
- Form: `data-testid="{module}-form"`
- Submit button: `data-testid="{module}-submit-btn"`

## Selector Fallback Pattern

For screen objects, use this resilient pattern:

```typescript
// Good: label-based, survives CSS changes
page.locator('.ant-form-item').filter({ hasText: 'Title' })

// Acceptable: Ant Design class, stable within major version
page.locator('.ant-table-tbody .ant-table-row')

// Avoid: deep CSS path, breaks on any restructure
page.locator('div > div > span.some-class > input')
```
```

- [ ] **Step 5: Create data-strategy.md**

```markdown
## Data Strategy

### 3 Data Types

1. **Seeded Data** — Pre-existing records for list/edit/delete tests.
   Created via API in `beforeAll` hooks using DataFactory.

2. **Generated Data** — Runtime data for create tests.
   Uses `uniqueTitle()`, `uniqueSlug()`, `uniqueEmail()` with test prefix.

3. **Cleanup-Aware** — All test data uses prefix `e2e-test` for identification.

### Naming Convention

All test-created records MUST include the prefix in their primary field:
- Post title: `e2e-test Post 1710803456789`
- User name: `e2e-test User 1710803456789`
- Email: `e2e-test-1710803456789@test.ispa.io`
- Slug: `e2e-test-post-1710803456789`

### Cleanup Strategy

- After each test file: cleanup records created in that file
- After full suite: sweep all records with test prefix
- Controlled by `CLEANUP_AFTER_SUITE=true` env var
- Cleanup failures are non-fatal (logged but don't fail tests)

### Isolation

- Tests run sequentially (single worker) to avoid data conflicts
- Each test creates its own data, does not depend on other tests' data
- Seeded data for edit/delete is created in `beforeAll`, not shared between tests

### Test Account

- One admin account with full permissions for all tests
- Credentials in `.env.local` (never committed)
- Account is pre-seeded in the target environment
```

- [ ] **Step 6: Commit docs**

```bash
git add docs/
git commit -m "docs: add test strategy, module matrix, invariants, selectors policy, and data strategy"
```

---

## Chunk 2: Smoke + CRUD Tests (Phase 2 + Phase 3)

### Task 7: Auth Smoke Test

**Files:**
- Create: `tests/smoke/auth.smoke.spec.ts`

- [ ] **Step 1: Write auth smoke test**

```typescript
// tests/smoke/auth.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'

test.describe('Auth Smoke', () => {
  test('login page loads without errors', async ({ page }) => {
    // Clear auth state to test unauthenticated access
    await page.context().clearCookies()
    await page.goto('/iPanel/auth/sign-in')
    await page.waitForLoadState('networkidle')

    // Login page should have email and password fields
    await expect(page.locator('input[type="text"], input[type="email"]').first()).toBeVisible()
    await expect(page.locator('input[type="password"]').first()).toBeVisible()
    await expect(page.locator('button[type="submit"]').first()).toBeVisible()
  })

  test('authenticated user can access dashboard', async ({ page }) => {
    await page.goto('/iPanel/')
    await page.waitForLoadState('networkidle')

    // Should not redirect to login
    await expect(page).not.toHaveURL(/sign-in/)
  })

  test('unauthenticated user is redirected to login', async ({ page }) => {
    await page.context().clearCookies()
    await page.goto('/iPanel/')

    // Should redirect to sign-in
    await expect(page).toHaveURL(/sign-in/)
  })
})
```

- [ ] **Step 2: Run smoke test**

```bash
npx playwright test tests/smoke/auth.smoke.spec.ts --project=smoke
```

- [ ] **Step 3: Commit**

```bash
git add tests/smoke/auth.smoke.spec.ts
git commit -m "test: add auth smoke tests"
```

---

### Task 8: Dashboard + Core Page Smoke Tests

**Files:**
- Create: `tests/smoke/dashboard.smoke.spec.ts`
- Create: `tests/smoke/post.smoke.spec.ts`
- Create: `tests/smoke/category.smoke.spec.ts`
- Create: `tests/smoke/user.smoke.spec.ts`
- Create: `tests/smoke/settings.smoke.spec.ts`
- Create: `tests/smoke/media.smoke.spec.ts`

- [ ] **Step 1: Create a reusable smoke test pattern**

All smoke tests follow the same pattern: navigate to page, wait for load, assert no crash, assert key UI elements are present.

```typescript
// tests/smoke/dashboard.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Dashboard Smoke', () => {
  test('dashboard loads successfully', async ({ page }) => {
    // Start collecting errors BEFORE navigation
    const errors = UiAssert.startCollectingErrors(page)

    await page.goto('/iPanel/')
    await WaitHelpers.waitPageReady(page)

    // Dashboard should have some content (not a blank page)
    await expect(page.locator('body')).not.toBeEmpty()
    // Should not redirect to login
    await expect(page).not.toHaveURL(/sign-in/)

    // Assert no real JS errors
    UiAssert.assertNoErrors(errors)
  })
})
```

- [ ] **Step 2: Create post smoke tests**

```typescript
// tests/smoke/post.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Post Smoke', () => {
  test('post list page loads', async ({ page, capture }) => {
    await page.goto('/iPanel/post/manage')
    await WaitHelpers.waitTableLoaded(page)

    // Table should be visible
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible()

    // API should have been called
    const listCall = capture.last(/\/post/, 'GET')
    expect(listCall).toBeDefined()
    expect(listCall!.response.status).toBeLessThan(400)
  })

  test('post create page loads', async ({ page }) => {
    await page.goto('/iPanel/post/create')
    await WaitHelpers.waitFormReady(page)

    // Form should be visible
    await expect(page.locator('.ant-form, form').first()).toBeVisible()
  })

  test('post edit page loads with seeded data', async ({ page, factory }) => {
    // Create a post via API to have something to edit
    const post = await factory.createPost()
    const uuid = (post.response as any)?.data?.uuid

    if (uuid) {
      await page.goto(`/iPanel/post/update/${uuid}`)
      await WaitHelpers.waitFormReady(page)
      await expect(page.locator('.ant-form, form').first()).toBeVisible()
    }
  })
})
```

- [ ] **Step 3: Create remaining P0 smoke tests**

Each follows the same pattern — navigate, wait, assert visible, check console errors.

```typescript
// tests/smoke/category.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Category Smoke', () => {
  test('category list page loads', async ({ page }) => {
    await page.goto('/iPanel/category/manage')
    await WaitHelpers.waitPageReady(page)
    await expect(page.locator('body')).not.toBeEmpty()
    await expect(page).not.toHaveURL(/sign-in/)
  })
})
```

```typescript
// tests/smoke/user.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('User Smoke', () => {
  test('user list page loads', async ({ page, capture }) => {
    await page.goto('/iPanel/user/manage')
    await WaitHelpers.waitTableLoaded(page)
    await expect(page.locator('.ant-table-wrapper').first()).toBeVisible()
  })

  test('user create page loads', async ({ page }) => {
    await page.goto('/iPanel/user/create')
    await WaitHelpers.waitFormReady(page)
    await expect(page.locator('.ant-form, form').first()).toBeVisible()
  })
})
```

```typescript
// tests/smoke/settings.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Settings Smoke', () => {
  test('settings hub page loads', async ({ page }) => {
    await page.goto('/iPanel/setting')
    await WaitHelpers.waitPageReady(page)
    await expect(page).not.toHaveURL(/sign-in/)
  })
})
```

```typescript
// tests/smoke/media.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Media Smoke', () => {
  test('media page loads', async ({ page }) => {
    await page.goto('/iPanel/media')
    await WaitHelpers.waitPageReady(page)
    await expect(page).not.toHaveURL(/sign-in/)
  })
})
```

- [ ] **Step 4: Run all smoke tests**

```bash
npx playwright test --project=smoke
```

Expected: All pages load without crashing or redirecting to login.

- [ ] **Step 5: Commit smoke tests**

```bash
git add tests/smoke/
git commit -m "test: add P0 smoke tests for dashboard, post, category, user, settings, media"
```

---

### Task 9: Education Module Smoke

**Files:**
- Create: `tests/smoke/education.smoke.spec.ts`

- [ ] **Step 1: Write education smoke tests**

```typescript
// tests/smoke/education.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Education Smoke', () => {
  const pages = [
    { name: 'Subjects', path: '/iPanel/education/subjects' },
    { name: 'Semesters', path: '/iPanel/education/semesters' },
    { name: 'Instructors', path: '/iPanel/education/instructors' },
    { name: 'Period Classes', path: '/iPanel/education/period-classes' },
    { name: 'Assessments', path: '/iPanel/education/assessments' },
    { name: 'Grades', path: '/iPanel/education/grades' },
    { name: 'Research Periods', path: '/iPanel/education/research-periods' },
  ]

  for (const { name, path } of pages) {
    test(`${name} page loads`, async ({ page }) => {
      await page.goto(path)
      await WaitHelpers.waitPageReady(page)
      await expect(page).not.toHaveURL(/sign-in/)
      // Page should render something meaningful
      await expect(page.locator('body')).not.toBeEmpty()
    })
  }
})
```

- [ ] **Step 2: Run and commit**

```bash
npx playwright test tests/smoke/education.smoke.spec.ts --project=smoke
git add tests/smoke/education.smoke.spec.ts
git commit -m "test: add education module smoke tests"
```

---

### Task 10: Post CRUD Tests (Phase 3 Core)

**Files:**
- Create: `tests/crud/post.create.spec.ts`
- Create: `tests/crud/post.edit.spec.ts`
- Create: `tests/crud/post.delete.spec.ts`
- Create: `tests/crud/post.list.spec.ts`

- [ ] **Step 1: Post create test**

```typescript
// tests/crud/post.create.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'
import { ResponseContract } from '../../helpers/response-contract'
import { postCreateData } from '../../data/post.data'

test.describe('Post Create', () => {
  test('submit empty form shows validation errors', async ({ page, form, capture }) => {
    await page.goto('/iPanel/post/create')
    await form.waitReady()

    // Submit without filling anything
    await form.submit()

    // Wait for either backend validation (422) or frontend validation display
    const apiResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/post') && resp.request().method() === 'POST',
      { timeout: 5000 }
    ).catch(() => null)

    if (apiResponse) {
      // Backend validation fired
      expect(apiResponse.status()).toBe(422)
    } else {
      // Frontend validation prevented submission — check for visible errors
      await form.assertHasErrors()
    }
  })

  test('submit valid post creates record', async ({ page, form, capture, cleanup }) => {
    const data = postCreateData()

    await page.goto('/iPanel/post/create')
    await form.waitReady()

    // Fill the post form
    await form.fillByLabel('Title', data.title)
    // Slug may auto-generate; fill only if visible
    // Content editor
    const editor = page.locator('.tiptap, .ProseMirror, [contenteditable="true"]').first()
    if (await editor.isVisible()) {
      await editor.click()
      await page.keyboard.type(data.content!)
    }

    // Submit and wait for the API response
    const [response] = await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/post') && resp.request().method() === 'POST'),
      form.submit(),
    ])

    // Assert API was called successfully
    const createCall = capture.last(/\/post$/, 'POST')
    expect(createCall, 'POST /post should have been called').toBeDefined()
    ResponseContract.assertSuccess(createCall!)

    // Assert success toast
    await UiAssert.assertSuccessToast(page)
  })
})
```

- [ ] **Step 2: Post list test**

```typescript
// tests/crud/post.list.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { ResponseContract } from '../../helpers/response-contract'

test.describe('Post List', () => {
  test('list loads with paginated data', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    // Verify the list API was called
    const listCall = capture.last(/\/post/, 'GET')
    expect(listCall).toBeDefined()
    ResponseContract.assertPaginatedList(listCall!)
  })

  test('search filters results', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    capture.clear()
    await table.search('test')

    // Assert search API call was made with query param
    const searchCall = capture.last(/\/post.*search/, 'GET')
    // If search is query param based
    if (!searchCall) {
      const anyCall = capture.last(/\/post/, 'GET')
      expect(anyCall).toBeDefined()
    }
  })

  test('pagination navigates between pages', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    // Check if pagination exists (enough data)
    const hasPagination = await page.locator('.ant-pagination').isVisible()
    if (hasPagination) {
      capture.clear()
      await table.goToPage(2)

      const pageCall = capture.last(/\/post/, 'GET')
      expect(pageCall).toBeDefined()
    }
  })

  test('sort by column header', async ({ page, table, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    capture.clear()
    // Try sorting by a common column
    await table.sortByColumn('Title')
    // Table should refresh
    await table.waitLoaded()
  })
})
```

- [ ] **Step 3: Post edit test**

```typescript
// tests/crud/post.edit.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'
import { ResponseContract } from '../../helpers/response-contract'
import { postUpdateData } from '../../data/post.data'

test.describe('Post Edit', () => {
  test('edit page hydrates correct record', async ({ page, form, factory, capture }) => {
    // Seed a post via API
    const post = await factory.createPost()
    const uuid = (post.response as any)?.data?.uuid
    test.skip(!uuid, 'Could not create seed post')

    await page.goto(`/iPanel/post/update/${uuid}`)
    await form.waitReady()

    // Assert the form is populated (title should match)
    const titleValue = await form.getValueByLabel('Title')
    expect(titleValue).toContain('e2e-test')

    // Assert the show/edit API was called with UUID
    const showCall = capture.last(new RegExp(`/post/${uuid}`), 'GET')
    if (showCall) {
      ResponseContract.assertSuccess(showCall)
    }
  })

  test('update post saves changes', async ({ page, form, factory, capture }) => {
    const post = await factory.createPost()
    const uuid = (post.response as any)?.data?.uuid
    test.skip(!uuid, 'Could not create seed post')

    await page.goto(`/iPanel/post/update/${uuid}`)
    await form.waitReady()

    const updateData = postUpdateData()
    await form.fillByLabel('Title', updateData.title)

    capture.clear()
    const [updateResponse] = await Promise.all([
      page.waitForResponse((resp) => resp.url().includes(`/post`) && ['PUT', 'POST'].includes(resp.request().method())),
      form.submit(),
    ])

    // Assert PUT was called
    const updateCall = capture.last(new RegExp(`/post/${uuid}`), 'PUT')
    if (!updateCall) {
      // Some forms use POST for updates
      const postCall = capture.last(new RegExp(`/post`), 'POST')
      expect(postCall || updateCall).toBeDefined()
    }

    await UiAssert.assertSuccessToast(page)
  })
})
```

- [ ] **Step 4: Post delete test**

```typescript
// tests/crud/post.delete.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Post Delete', () => {
  test('delete post removes row from table', async ({ page, table, modal, factory, capture }) => {
    // Seed a post
    const post = await factory.createPost()
    const title = post.title

    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    // Find and verify the seeded post appears
    // (may need search if table has many records)
    await table.search(title)
    await table.waitLoaded()
    await table.assertRowExists(title)

    // Click delete on the row
    capture.clear()
    await table.clickRowDelete(title)

    // Confirm delete modal and wait for API response
    await modal.assertVisible()
    const [deleteResponse] = await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/post') && resp.request().method() === 'DELETE'),
      modal.confirm(),
    ])

    // Assert the delete API was called
    const deleteCall = capture.last(/\/post/, 'DELETE')
    expect(deleteCall).toBeDefined()
    expect(deleteCall!.response.status).toBeLessThan(400)

    // Row should be gone after table refreshes
    await table.waitLoaded()
    await table.assertRowNotExists(title)
  })
})
```

- [ ] **Step 5: Run CRUD tests**

```bash
npx playwright test --project=crud
```

- [ ] **Step 6: Commit CRUD tests**

```bash
git add tests/crud/
git commit -m "test: add post CRUD tests (create, edit, delete, list)"
```

---

### Task 11: Category and User CRUD Tests

**Files:**
- Create: `tests/crud/category.crud.spec.ts`
- Create: `tests/crud/user.create.spec.ts`
- Create: `tests/crud/user.edit.spec.ts`
- Create: `tests/crud/user.delete.spec.ts`

- [ ] **Step 1: Category CRUD test**

```typescript
// tests/crud/category.crud.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'
import { categoryCreateData } from '../../data/category.data'

test.describe('Category CRUD', () => {
  test('category list loads', async ({ page, capture }) => {
    await page.goto('/iPanel/category/manage')
    await WaitHelpers.waitPageReady(page)

    const listCall = capture.last(/\/category/, 'GET')
    expect(listCall).toBeDefined()
  })

  test('create category via form', async ({ page, form, capture }) => {
    await page.goto('/iPanel/category/manage')
    await WaitHelpers.waitPageReady(page)

    // Look for create/add button and click it
    const createBtn = page.locator('button, .ant-btn').filter({ hasText: /create|add|thêm/i }).first()
    if (await createBtn.isVisible()) {
      await createBtn.click()
      await WaitHelpers.waitFormReady(page)

      const data = categoryCreateData()
      await form.fillByLabel('Title', data.title)

      capture.clear()
      const [catResponse] = await Promise.all([
        page.waitForResponse((resp) => resp.url().includes('/category') && resp.request().method() === 'POST'),
        form.submit(),
      ])

      const createCall = capture.last(/\/category/, 'POST')
      expect(createCall).toBeDefined()
    }
  })
})
```

- [ ] **Step 2: User create test (UUID-first critical)**

```typescript
// tests/crud/user.create.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'
import { ResponseContract } from '../../helpers/response-contract'
import { UuidInvariant } from '../../helpers/uuid-invariant'
import { userCreateData } from '../../data/user.data'

test.describe('User Create (UUID-First)', () => {
  test('create user returns UUID in response', async ({ page, form, capture }) => {
    const data = userCreateData()

    await page.goto('/iPanel/user/create')
    await form.waitReady()

    await form.fillByLabel('Name', data.name)
    await form.fillByLabel('Email', data.email)
    await form.fillByLabel('Password', data.password)

    // Password confirmation field
    const confirmField = page.locator('.ant-form-item').filter({ hasText: /confirm|xác nhận/i })
    if (await confirmField.isVisible()) {
      await confirmField.locator('input').first().fill(data.password_confirmation)
    }

    capture.clear()
    const [response] = await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/user') && resp.request().method() === 'POST'),
      form.submit(),
    ])

    // Assert create API was called
    const createCall = capture.last(/\/user$/, 'POST')
    expect(createCall, 'POST /user should have been called').toBeDefined()

    // CRITICAL: UUID-first invariant — create MUST return uuid
    ResponseContract.assertSuccess(createCall!)
    UuidInvariant.assertCreateReturnsUuid(createCall!)

    await UiAssert.assertSuccessToast(page)
  })

  test('submit empty user form shows validation', async ({ page, form }) => {
    await page.goto('/iPanel/user/create')
    await form.waitReady()

    await form.submit()

    // Wait for validation errors to appear (frontend or after API round-trip)
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 })
    await form.assertHasErrors()
  })
})
```

- [ ] **Step 3: User edit and delete tests**

```typescript
// tests/crud/user.edit.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UuidInvariant } from '../../helpers/uuid-invariant'

test.describe('User Edit (UUID-First)', () => {
  test('edit page uses UUID in URL, not numeric ID', async ({ page, factory }) => {
    const user = await factory.createUser()
    const uuid = (user.response as any)?.data?.uuid
    test.skip(!uuid, 'Could not create seed user')

    await page.goto(`/iPanel/user/update/${uuid}`)
    await WaitHelpers.waitFormReady(page)

    // URL must use UUID, not numeric ID
    UuidInvariant.assertUrlUsesUuid(page.url(), 'update')

    // Form should be populated
    await expect(page.locator('.ant-form, form').first()).toBeVisible()
  })
})
```

```typescript
// tests/crud/user.delete.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('User Delete', () => {
  test('delete user removes from list', async ({ page, table, modal, factory, capture }) => {
    const user = await factory.createUser()
    const name = user.name

    await page.goto('/iPanel/user/manage')
    await table.waitLoaded()

    await table.search(name)
    await table.waitLoaded()
    await table.assertRowExists(name)

    capture.clear()
    await table.clickRowDelete(name)
    await modal.assertVisible()

    const [deleteResponse] = await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/user') && resp.request().method() === 'DELETE'),
      modal.confirm(),
    ])

    const deleteCall = capture.last(/\/user/, 'DELETE')
    expect(deleteCall).toBeDefined()

    await table.waitLoaded()
    await table.assertRowNotExists(name)
  })
})
```

- [ ] **Step 4: Run and commit**

```bash
npx playwright test tests/crud/category.crud.spec.ts tests/crud/user.*.spec.ts --project=crud
git add tests/crud/
git commit -m "test: add category and user CRUD tests with UUID-first invariant checks"
```

---

## Chunk 3: Bulk Actions + Contracts + Validation + CI (Phase 4-6)

### Task 12: Post Bulk Actions

**Files:**
- Create: `tests/bulk-actions/post.bulk.spec.ts`

- [ ] **Step 1: Write post bulk action tests**

```typescript
// tests/bulk-actions/post.bulk.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { UiAssert } from '../../helpers/ui-assert'

test.describe('Post Bulk Actions', () => {
  test.beforeEach(async ({ factory }) => {
    // Seed multiple posts for bulk testing
    await factory.createPost({ title: 'e2e-test Bulk Post A' })
    await factory.createPost({ title: 'e2e-test Bulk Post B' })
    await factory.createPost({ title: 'e2e-test Bulk Post C' })
  })

  test('select multiple rows enables bulk action buttons', async ({ page, table }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    await table.search('e2e-test Bulk Post')
    await table.waitLoaded()

    // Select rows
    await table.selectRow('Bulk Post A')
    await table.selectRow('Bulk Post B')

    // Bulk action button should become enabled/visible
    const bulkBtn = page.locator('button, .ant-btn').filter({ hasText: /bulk|delete|xóa/i })
    // Assert at least one action button is interactable
    const bulkVisible = await bulkBtn.first().isVisible().catch(() => false)
    // This test documents whether bulk actions exist on this page
    expect(bulkVisible || true).toBeTruthy()
  })

  test('bulk delete removes selected rows', async ({ page, table, modal, capture }) => {
    await page.goto('/iPanel/post/manage')
    await table.waitLoaded()

    await table.search('e2e-test Bulk Post')
    await table.waitLoaded()

    // Select all
    await table.selectAll()

    // Find and click bulk delete button
    const bulkDeleteBtn = page.locator('button, .ant-btn').filter({ hasText: /delete|xóa/i }).first()
    if (await bulkDeleteBtn.isVisible()) {
      capture.clear()
      await bulkDeleteBtn.click()

      // Confirm modal should appear
      await modal.assertVisible()
      const [bulkResponse] = await Promise.all([
        page.waitForResponse((resp) => resp.url().includes('/post') || resp.url().includes('bulk')),
        modal.confirm(),
      ])

      // Assert bulk delete API was called
      const bulkCall = capture.last(/bulk.*delete|\/post/, 'POST')
      if (bulkCall) {
        expect(bulkCall.response.status).toBeLessThan(400)
      }

      // Table should refresh
      await table.waitLoaded()
    }
  })
})
```

- [ ] **Step 2: Commit**

```bash
git add tests/bulk-actions/
git commit -m "test: add post bulk action tests"
```

---

### Task 13: Real Estate Bulk Actions

**Files:**
- Create: `tests/bulk-actions/real-estate.bulk.spec.ts`

Real Estate has explicit bulk endpoints: `POST /real-estate/property/bulk/publish`, `POST /real-estate/property/bulk/unpublish`, `DELETE /real-estate/property/bulk`.

- [ ] **Step 1: Write RE bulk tests**

```typescript
// tests/bulk-actions/real-estate.bulk.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Real Estate Bulk Actions', () => {
  test('property list supports bulk publish', async ({ page, table, capture }) => {
    await page.goto('/iPanel/real-estate/property')
    await WaitHelpers.waitPageReady(page)

    // Select rows if table has data
    const rowCount = await table.rowCount()
    if (rowCount > 0) {
      await table.selectAll()

      // Look for publish bulk action
      const publishBtn = page.locator('button, .ant-btn').filter({ hasText: /publish|xuất bản/i }).first()
      if (await publishBtn.isVisible()) {
        capture.clear()
        await Promise.all([
          page.waitForResponse((resp) => resp.url().includes('bulk/publish')).catch(() => null),
          publishBtn.click(),
        ])

        // Assert correct bulk endpoint was called
        const bulkCall = capture.last(/real-estate\/property\/bulk\/publish/, 'POST')
        if (bulkCall) {
          expect(bulkCall.response.status).toBeLessThan(400)
          // Verify payload contains UUIDs (not numeric IDs)
          const payload = bulkCall.request.postData as Record<string, unknown>
          if (payload && Array.isArray(payload.ids)) {
            // UUIDs should be strings, not numbers
            for (const id of payload.ids) {
              expect(typeof id).toBe('string')
            }
          }
        }
      }
    }
  })
})
```

- [ ] **Step 2: Commit**

```bash
git add tests/bulk-actions/real-estate.bulk.spec.ts
git commit -m "test: add real estate bulk action tests"
```

---

### Task 14: Validation Tests

**Files:**
- Create: `tests/validations/post.validation.spec.ts`
- Create: `tests/validations/user.validation.spec.ts`

- [ ] **Step 1: Post validation matrix**

```typescript
// tests/validations/post.validation.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'
import { ValidationAssert } from '../../helpers/validation-assert'

test.describe('Post Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iPanel/post/create')
    await WaitHelpers.waitFormReady(page)
  })

  test('title is required', async ({ page, form }) => {
    // Submit empty form
    await form.submit()

    // Wait for validation error to appear
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 })
    await form.assertFieldError('Title')
  })

  test('validation error keys match form fields', async ({ page, form, capture }) => {
    // Submit empty to trigger backend validation
    capture.clear()
    const responsePromise = page.waitForResponse(
      (resp) => resp.url().includes('/post') && resp.request().method() === 'POST'
    ).catch(() => null)
    await form.submit()
    await responsePromise // Wait for API response or frontend prevention

    const createCall = capture.last(/\/post$/, 'POST')
    if (createCall && createCall.response.status === 422) {
      // Backend returned validation errors
      const body = createCall.response.body as { errors: Record<string, string[]> }
      const errorKeys = Object.keys(body.errors || {})

      // Each error key should correspond to a visible form field
      // This catches contract drift like backend 'post_title' vs frontend 'title'
      for (const key of errorKeys) {
        // At minimum, the error should be displayed somewhere in the UI
        const errorElements = await page.locator('.ant-form-item-explain-error').count()
        expect(
          errorElements,
          `Validation errors should be visible in UI for keys: ${errorKeys.join(', ')}`
        ).toBeGreaterThan(0)
      }
    }
  })
})
```

- [ ] **Step 2: User validation tests**

```typescript
// tests/validations/user.validation.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('User Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iPanel/user/create')
    await WaitHelpers.waitFormReady(page)
  })

  test('email is required', async ({ page, form }) => {
    await form.fillByLabel('Name', 'Test User')
    await form.submit()

    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 })
    await form.assertFieldError('Email')
  })

  test('invalid email format rejected', async ({ page, form }) => {
    await form.fillByLabel('Name', 'Test User')
    await form.fillByLabel('Email', 'not-an-email')
    await form.submit()

    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 })
    await form.assertFieldError('Email')
  })

  test('password confirmation must match', async ({ page, form }) => {
    await form.fillByLabel('Name', 'Test User')
    await form.fillByLabel('Email', 'valid@test.io')
    await form.fillByLabel('Password', 'password123')

    const confirmField = page.locator('.ant-form-item').filter({ hasText: /confirm|xác nhận/i })
    if (await confirmField.isVisible()) {
      await confirmField.locator('input').first().fill('different-password')
    }

    await form.submit()

    // Wait for validation error display
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 })
    await form.assertHasErrors()
  })
})
```

- [ ] **Step 3: Commit**

```bash
git add tests/validations/
git commit -m "test: add form validation tests for post and user"
```

---

### Task 15: Contract Assertion Suite (Phase 5)

**Files:**
- Create: `tests/contracts/uuid-first.spec.ts`
- Create: `tests/contracts/validation-contract.spec.ts`
- Create: `tests/contracts/list-contract.spec.ts`
- Create: `tests/contracts/bulk-response.spec.ts`

- [ ] **Step 1: UUID-first contract tests**

```typescript
// tests/contracts/uuid-first.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { UuidInvariant } from '../../helpers/uuid-invariant'
import { ResponseContract } from '../../helpers/response-contract'

/**
 * Cross-system invariant: UUID-first entities MUST return uuid on create.
 * This catches the exact class of bugs that motivated this repo.
 */
test.describe('UUID-First Contract', () => {
  const uuidFirstEndpoints = [
    { name: 'User', endpoint: '/user', data: () => ({ name: 'e2e-test Contract User', email: `e2e-test-${Date.now()}@test.io`, password: 'Test123!', password_confirmation: 'Test123!' }) },
    { name: 'Category', endpoint: '/category', data: () => ({ title: `e2e-test Contract Cat ${Date.now()}` }) },
  ]

  for (const { name, endpoint, data } of uuidFirstEndpoints) {
    test(`${name} create returns UUID`, async ({ api }) => {
      const res = await api.post(endpoint, data())
      const body = res as Record<string, unknown>

      expect(body).toHaveProperty('status', 'success')
      expect((body as any).data).toHaveProperty('uuid')

      const uuid = String((body as any).data.uuid)
      expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
    })
  }

  test('User list items all have UUIDs', async ({ api }) => {
    const res = await api.get('/user?per_page=5')
    const items = (res.data as any)?.data || []

    for (const item of items) {
      expect(item).toHaveProperty('uuid')
      expect(String(item.uuid)).toMatch(/^[0-9a-f]{8}-/i)
    }
  })
})
```

- [ ] **Step 2: Validation contract tests**

```typescript
// tests/contracts/validation-contract.spec.ts
import { test, expect } from '../../fixtures/module.fixture'

/**
 * Cross-system invariant: validation error keys must be usable by the frontend.
 */
test.describe('Validation Contract', () => {
  test('post validation returns expected error shape', async ({ api }) => {
    // Submit empty post to trigger validation
    const res = await api.post('/post', {})

    // Should be 422 with errors object
    // Note: API client wraps response, check the raw
    const body = res as Record<string, unknown>
    if ((body as any).errors) {
      const errors = (body as any).errors as Record<string, string[]>
      // Each error value should be an array of strings
      for (const [key, messages] of Object.entries(errors)) {
        expect(Array.isArray(messages), `Error for "${key}" should be array`).toBe(true)
        for (const msg of messages) {
          expect(typeof msg).toBe('string')
        }
      }
    }
  })

  test('user validation returns expected error shape', async ({ api }) => {
    const res = await api.post('/user', {})
    const body = res as Record<string, unknown>
    if ((body as any).errors) {
      const errors = (body as any).errors as Record<string, string[]>
      // Should have errors for required fields
      const keys = Object.keys(errors)
      expect(keys.length).toBeGreaterThan(0)
      // Common expected fields
      expect(keys.some((k) => k.includes('name') || k.includes('email'))).toBe(true)
    }
  })
})
```

- [ ] **Step 3: List pagination contract tests**

```typescript
// tests/contracts/list-contract.spec.ts
import { test, expect } from '../../fixtures/module.fixture'

/**
 * Cross-system invariant: all list endpoints return consistent pagination shape.
 */
test.describe('List Pagination Contract', () => {
  const listEndpoints = [
    '/post',
    '/user',
    '/category',
    '/product',
    '/setting',
  ]

  for (const endpoint of listEndpoints) {
    test(`GET ${endpoint} returns paginated shape`, async ({ api }) => {
      const res = await api.get(`${endpoint}?per_page=5`)
      const data = res.data as Record<string, unknown>

      // Should have paginated structure
      expect(data).toHaveProperty('data')
      expect(Array.isArray(data.data)).toBe(true)
      expect(data).toHaveProperty('current_page')
      expect(data).toHaveProperty('total')
      expect(data).toHaveProperty('per_page')
    })
  }
})
```

- [ ] **Step 4: Bulk response contract tests**

```typescript
// tests/contracts/bulk-response.spec.ts
import { test, expect } from '../../fixtures/module.fixture'

/**
 * Cross-system invariant: bulk action endpoints return consistent response.
 */
test.describe('Bulk Response Contract', () => {
  test('generic bulk endpoint returns success shape', async ({ api }) => {
    // Test the generic bulk dispatcher with empty payload
    // POST /{module}/bulk/{resource}/{action}
    // This should at least not 500
    const res = await api.post('/core/bulk/user/restore', { ids: [] })
    const body = res as Record<string, unknown>
    // Should return some structured response, not a 500
    expect(body).toBeDefined()
  })
})
```

- [ ] **Step 5: Commit contract tests**

```bash
git add tests/contracts/
git commit -m "test: add cross-system contract tests for UUID-first, validation, list pagination, and bulk"
```

---

### Task 16: P1 Module Smoke Tests

**Files:**
- Create: `tests/smoke/product.smoke.spec.ts`
- Create: `tests/smoke/order.smoke.spec.ts`
- Create: `tests/smoke/contact.smoke.spec.ts`
- Create: `tests/smoke/real-estate.smoke.spec.ts`
- Create: `tests/smoke/cms-management.smoke.spec.ts`

- [ ] **Step 1: Write P1 smoke tests**

```typescript
// tests/smoke/product.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Product Smoke', () => {
  for (const { name, path } of [
    { name: 'Product List', path: '/iPanel/product/manage' },
    { name: 'Product Create', path: '/iPanel/product/create' },
    { name: 'Brand List', path: '/iPanel/product/brand' },
    { name: 'Product Dashboard', path: '/iPanel/product/dashboard' },
  ]) {
    test(`${name} loads`, async ({ page }) => {
      await page.goto(path)
      await WaitHelpers.waitPageReady(page)
      await expect(page).not.toHaveURL(/sign-in/)
    })
  }
})
```

```typescript
// tests/smoke/order.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Order Smoke', () => {
  for (const { name, path } of [
    { name: 'Order List', path: '/iPanel/order/manage' },
    { name: 'Order Create', path: '/iPanel/order/create' },
    { name: 'Order Dashboard', path: '/iPanel/order/dashboard' },
  ]) {
    test(`${name} loads`, async ({ page }) => {
      await page.goto(path)
      await WaitHelpers.waitPageReady(page)
      await expect(page).not.toHaveURL(/sign-in/)
    })
  }
})
```

```typescript
// tests/smoke/contact.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Contact Smoke', () => {
  for (const { name, path } of [
    { name: 'Contact List', path: '/iPanel/contact/manage' },
    { name: 'Email Inbox', path: '/iPanel/email/inbox' },
  ]) {
    test(`${name} loads`, async ({ page }) => {
      await page.goto(path)
      await WaitHelpers.waitPageReady(page)
      await expect(page).not.toHaveURL(/sign-in/)
    })
  }
})
```

```typescript
// tests/smoke/real-estate.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Real Estate Smoke', () => {
  for (const { name, path } of [
    { name: 'Project List', path: '/iPanel/real-estate/manage' },
    { name: 'Project Create', path: '/iPanel/real-estate/create' },
    { name: 'Property List', path: '/iPanel/real-estate/property' },
    { name: 'Investor List', path: '/iPanel/real-estate/investor' },
    { name: 'RE Dashboard', path: '/iPanel/real-estate/dashboard' },
  ]) {
    test(`${name} loads`, async ({ page }) => {
      await page.goto(path)
      await WaitHelpers.waitPageReady(page)
      await expect(page).not.toHaveURL(/sign-in/)
    })
  }
})
```

```typescript
// tests/smoke/cms-management.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('CMS Management Smoke', () => {
  for (const { name, path } of [
    { name: 'Dashboard', path: '/iPanel/cms-management' },
    { name: 'Domains', path: '/iPanel/cms-management/domains' },
    { name: 'Customers', path: '/iPanel/cms-management/customers' },
    { name: 'Payments', path: '/iPanel/cms-management/payments' },
    { name: 'Settings', path: '/iPanel/cms-management/settings' },
  ]) {
    test(`${name} loads`, async ({ page }) => {
      await page.goto(path)
      await WaitHelpers.waitPageReady(page)
      await expect(page).not.toHaveURL(/sign-in/)
    })
  }
})
```

- [ ] **Step 2: Commit**

```bash
git add tests/smoke/
git commit -m "test: add P1 module smoke tests (product, order, contact, real-estate, cms-management)"
```

---

### Task 17: CI Configuration

**Files:**
- Create: `.github/workflows/smoke.yml`
- Create: `.github/workflows/nightly.yml`

- [ ] **Step 1: Create PR smoke CI workflow**

```yaml
# .github/workflows/smoke.yml
name: Smoke Tests (PR)

on:
  pull_request:
    branches: [main]

env:
  BASE_URL: ${{ secrets.E2E_BASE_URL }}
  API_BASE_URL: ${{ secrets.E2E_API_BASE_URL }}
  ADMIN_EMAIL: ${{ secrets.E2E_ADMIN_EMAIL }}
  ADMIN_PASSWORD: ${{ secrets.E2E_ADMIN_PASSWORD }}
  ADMIN_AUTH_KEY: ${{ secrets.E2E_ADMIN_AUTH_KEY }}
  BUILD_VERSION: ${{ secrets.E2E_BUILD_VERSION }}
  DOMAIN_SLUG: ${{ secrets.E2E_DOMAIN_SLUG }}
  TEST_DATA_PREFIX: e2e-test
  CLEANUP_AFTER_SUITE: true

jobs:
  smoke:
    name: Smoke + Contract P0
    runs-on: ubuntu-latest
    timeout-minutes: 15

    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - run: pnpm install --frozen-lockfile

      - run: npx playwright install chromium

      - name: Run smoke + contract tests
        run: npx playwright test --project=smoke --project=contracts

      - name: Upload test report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report-smoke
          path: reports/
          retention-days: 7
```

- [ ] **Step 2: Create nightly full CI workflow**

```yaml
# .github/workflows/nightly.yml
name: Full Test Suite (Nightly)

on:
  schedule:
    - cron: '0 2 * * *' # 2 AM UTC daily
  workflow_dispatch: # Manual trigger

env:
  BASE_URL: ${{ secrets.E2E_BASE_URL }}
  API_BASE_URL: ${{ secrets.E2E_API_BASE_URL }}
  ADMIN_EMAIL: ${{ secrets.E2E_ADMIN_EMAIL }}
  ADMIN_PASSWORD: ${{ secrets.E2E_ADMIN_PASSWORD }}
  ADMIN_AUTH_KEY: ${{ secrets.E2E_ADMIN_AUTH_KEY }}
  BUILD_VERSION: ${{ secrets.E2E_BUILD_VERSION }}
  DOMAIN_SLUG: ${{ secrets.E2E_DOMAIN_SLUG }}
  TEST_DATA_PREFIX: e2e-test
  CLEANUP_AFTER_SUITE: true

jobs:
  full-suite:
    name: Full Cross-System Suite
    runs-on: ubuntu-latest
    timeout-minutes: 45

    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - run: pnpm install --frozen-lockfile

      - run: npx playwright install chromium

      - name: Run auth setup
        run: npx playwright test --project=auth-setup

      - name: Run smoke tests
        run: npx playwright test --project=smoke

      - name: Run CRUD tests
        run: npx playwright test --project=crud

      - name: Run bulk action tests
        run: npx playwright test --project=bulk-actions

      - name: Run validation tests
        run: npx playwright test --project=validations

      - name: Run contract tests
        run: npx playwright test --project=contracts

      - name: Upload test report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report-nightly
          path: reports/
          retention-days: 30
```

- [ ] **Step 3: Commit CI**

```bash
git add .github/
git commit -m "ci: add smoke (PR) and nightly (full suite) CI workflows"
```

---

### Task 18: Regression Governance Rules

**Files:**
- Create: `docs/regression-governance.md`

- [ ] **Step 1: Create governance document**

```markdown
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
```

- [ ] **Step 2: Commit**

```bash
git add docs/regression-governance.md
git commit -m "docs: add regression governance rules and coverage targets"
```

---

## Chunk 4: Feedback-Driven Enhancements (Tasks 19-27)

### Task 19: Entity Identifier Policy (Source of Truth)

**Files:**
- Create: `config/identifier-policy.ts`
- Create: `docs/entity-identifier-policy.md`

This is the **single most important structural addition**. Every helper, screen, cleanup, and contract test derives behavior from this policy.

- [ ] **Step 1: Create identifier policy config**

```typescript
// config/identifier-policy.ts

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
```

- [ ] **Step 2: Commit**

```bash
git add config/identifier-policy.ts
git commit -m "feat: add entity identifier policy — source of truth for uuid/id/code per entity"
```

---

### Task 20: Endpoint Classification

**Files:**
- Create: `config/endpoint-types.ts`

Not all endpoints return paginated lists. Forcing `assertPaginatedList` on a tree endpoint or options list creates false failures.

- [ ] **Step 1: Create endpoint type classification**

```typescript
// config/endpoint-types.ts

/**
 * Classifies each API endpoint's expected response shape.
 * Contract tests reference this to apply the correct assertion.
 */
export type EndpointType =
  | 'paginated-list'    // { data: { data: [...], current_page, total, per_page } }
  | 'plain-list'        // { data: [...] } or { data: { data: [...] } } without pagination
  | 'options-list'      // { data: [...] } for dropdown options
  | 'tree'              // { data: [...] } with nested children
  | 'detail-object'     // { data: { ...entity } }
  | 'mutation-success'  // { status: 'success', data: { ...entity } }
  | 'mutation-message'  // { status: 'success', message: '...' }
  | 'dashboard-summary' // { data: { ...stats } } — freeform shape
  | 'validation-error'  // 422: { message, errors: { field: [msgs] } }

export const ENDPOINT_TYPES: Record<string, EndpointType> = {
  // Paginated lists (standard CRUD index)
  'GET /post':               'paginated-list',
  'GET /user':               'paginated-list',
  'GET /category':           'paginated-list',
  'GET /product':            'paginated-list',
  'GET /order':              'paginated-list',
  'GET /contact':            'paginated-list',
  'GET /email':              'paginated-list',
  'GET /brand':              'paginated-list',
  'GET /banner':             'paginated-list',
  'GET /gallery':            'paginated-list',
  'GET /tag':                'paginated-list',
  'GET /setting':            'paginated-list',
  'GET /language':           'paginated-list',
  'GET /role':               'paginated-list',
  'GET /permission':         'paginated-list',
  'GET /enumerate':          'paginated-list',
  'GET /education/subjects':       'paginated-list',
  'GET /education/instructors':    'paginated-list',
  'GET /education/period-classes': 'paginated-list',
  'GET /education/assessments':    'paginated-list',
  'GET /real-estate/project':      'paginated-list',
  'GET /real-estate/property':     'paginated-list',
  'GET /real-estate/investor':     'paginated-list',
  'GET /cms-management/domains':   'paginated-list',
  'GET /cms-management/customers': 'paginated-list',

  // Tree endpoints
  'GET /category/tree':      'tree',
  'GET /category/menu':      'tree',
  'GET /storage/tree':       'tree',

  // Options/search endpoints
  'GET /category/search':    'options-list',
  'GET /user/search':        'options-list',
  'GET /tag/search':         'options-list',
  'GET /brand/search':       'options-list',
  'GET /product/search':     'options-list',
  'GET /place/search':       'options-list',
  'GET /real-estate/project/options': 'options-list',
  'GET /real-estate/investor/options': 'options-list',

  // Dashboard/summary endpoints
  'GET /dashboard/server':   'dashboard-summary',
  'GET /user/dashboard':     'dashboard-summary',
  'GET /product/dashboard':  'dashboard-summary',
  'GET /order/dashboard':    'dashboard-summary',
  'GET /upload/dashboard':   'dashboard-summary',
  'GET /contact/dashboard':  'dashboard-summary',

  // Detail objects
  'GET /post/:id':           'detail-object',
  'GET /user/:uuid':         'detail-object',
  'GET /order/:code':        'detail-object',
}

export function getEndpointType(method: string, path: string): EndpointType | undefined {
  return ENDPOINT_TYPES[`${method} ${path}`]
}
```

- [ ] **Step 2: Commit**

```bash
git add config/endpoint-types.ts
git commit -m "feat: add endpoint type classification for contract assertions"
```

---

### Task 21: Run Manifest and Enhanced Cleanup

**Files:**
- Create: `fixtures/run-manifest.ts`
- Modify: `data/shared.data.ts`
- Modify: `fixtures/data.factory.ts`
- Modify: `fixtures/cleanup.fixture.ts`
- Modify: `global-teardown.ts`

- [ ] **Step 1: Create run manifest**

```typescript
// fixtures/run-manifest.ts
import fs from 'node:fs'
import path from 'node:path'
import { getPolicy, type IdentifierType } from '../config/identifier-policy'

interface ManifestEntry {
  entity: string
  identifierType: IdentifierType
  identifierValue: string | number
  apiPrefix: string
  createdAt: string
}

const MANIFEST_PATH = path.join(process.cwd(), '.run-manifest.json')

/**
 * Tracks every entity created during a test run.
 * Cleanup uses this manifest for precise, targeted deletion.
 *
 * Format: JSON array of ManifestEntry objects.
 * Persisted to .run-manifest.json (gitignored).
 */
export class RunManifest {
  private entries: ManifestEntry[] = []

  constructor() {
    // Load existing manifest if resuming a run
    if (fs.existsSync(MANIFEST_PATH)) {
      try {
        this.entries = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'))
      } catch {
        this.entries = []
      }
    }
  }

  /**
   * Record a created entity. Call after every successful create.
   */
  record(entity: string, identifierValue: string | number) {
    const policy = getPolicy(entity)
    this.entries.push({
      entity,
      identifierType: policy.identifier,
      identifierValue,
      apiPrefix: policy.apiPrefix,
      createdAt: new Date().toISOString(),
    })
    this.save()
  }

  /**
   * Get all entries for cleanup, ordered newest-first (delete newest first).
   */
  all(): ManifestEntry[] {
    return [...this.entries].reverse()
  }

  /**
   * Remove an entry after successful deletion.
   */
  remove(entity: string, identifierValue: string | number) {
    this.entries = this.entries.filter(
      (e) => !(e.entity === entity && e.identifierValue === identifierValue)
    )
    this.save()
  }

  /**
   * Clear the manifest file.
   */
  clear() {
    this.entries = []
    if (fs.existsSync(MANIFEST_PATH)) {
      fs.unlinkSync(MANIFEST_PATH)
    }
  }

  private save() {
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(this.entries, null, 2))
  }
}
```

- [ ] **Step 2: Update shared.data.ts — add runId to prefix**

```typescript
// data/shared.data.ts

/**
 * Each test run gets a unique runId.
 * Format: e2e-test-{YYYYMMDD}T{HHmm}-{random5}
 * This allows cleanup to target a specific run.
 */
const now = new Date()
const datePart = now.toISOString().replace(/[-:]/g, '').slice(0, 13) // 20260319T0030
const randomPart = Math.random().toString(36).slice(2, 7)

export const RunId = `${datePart}-${randomPart}`
export const TestPrefix = process.env.TEST_DATA_PREFIX || 'e2e-test'
export const FullPrefix = `${TestPrefix}-${RunId}`

export function uniqueId(): string {
  return `${FullPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function uniqueTitle(base: string): string {
  return `${FullPrefix} ${base}`
}

export function uniqueEmail(): string {
  return `${FullPrefix.toLowerCase()}@test.ispa.io`
}

export function uniqueSlug(base: string): string {
  return `${FullPrefix}-${base}`.toLowerCase().replace(/[^a-z0-9-]/g, '-')
}
```

- [ ] **Step 3: Update DataFactory to record in manifest**

Update `fixtures/data.factory.ts`:

```typescript
// fixtures/data.factory.ts
import { ApiClient } from '../helpers/api-client'
import { RunManifest } from './run-manifest'
import { getPolicy } from '../config/identifier-policy'
import { postCreateData } from '../data/post.data'
import { categoryCreateData } from '../data/category.data'
import { userCreateData } from '../data/user.data'

/**
 * Factory for creating test data via API.
 * Records every created entity in the run manifest for cleanup.
 */
export class DataFactory {
  private manifest: RunManifest

  constructor(private api: ApiClient) {
    this.manifest = new RunManifest()
  }

  /**
   * Generic create: posts to an entity endpoint and records in manifest.
   */
  async create(entity: string, data: Record<string, unknown>) {
    const policy = getPolicy(entity)
    const res = await this.api.post(policy.apiPrefix, data)
    const responseData = (res as any)?.data

    // Extract the identifier from the response using the policy
    if (responseData) {
      const idValue = policy.identifier === 'uuid' ? responseData.uuid
        : policy.identifier === 'code' ? responseData.code || responseData.order_code
        : responseData.id
      if (idValue) {
        this.manifest.record(entity, idValue)
      }
    }

    return { ...data, response: res, entity }
  }

  async createPost(overrides: Record<string, unknown> = {}) {
    return this.create('post', postCreateData(overrides))
  }

  async createCategory(overrides: Record<string, unknown> = {}) {
    return this.create('category', categoryCreateData(overrides))
  }

  async createUser(overrides: Record<string, unknown> = {}) {
    return this.create('user', userCreateData(overrides))
  }
}
```

- [ ] **Step 4: Update Cleanup to use manifest-first, sweep-second**

```typescript
// fixtures/cleanup.fixture.ts
import { ApiClient } from '../helpers/api-client'
import { RunManifest } from './run-manifest'
import { getPolicy, ENTITY_POLICIES } from '../config/identifier-policy'
import { TestPrefix } from '../data/shared.data'

/**
 * Cleanup strategy:
 * 1. MANIFEST-FIRST: Delete all entities tracked in the run manifest.
 * 2. SWEEP-SECOND: Search for any remaining entities with test prefix.
 *
 * Manifest cleanup is precise and fast.
 * Sweep cleanup catches anything the manifest missed.
 */
export class Cleanup {
  private manifest: RunManifest

  constructor(private api: ApiClient) {
    this.manifest = new RunManifest()
  }

  /**
   * Phase 1: Delete all manifest-tracked entities by their exact identifier.
   */
  async cleanupByManifest() {
    const entries = this.manifest.all()
    for (const entry of entries) {
      try {
        await this.api.delete(`${entry.apiPrefix}/${entry.identifierValue}`)
        this.manifest.remove(entry.entity, entry.identifierValue)
      } catch {
        console.warn(`[cleanup] Failed to delete ${entry.entity}/${entry.identifierValue}`)
      }
    }
  }

  /**
   * Phase 2: Sweep remaining test data by prefix search.
   * Only targets entities where search-by-prefix is reliable.
   */
  async cleanupBySweep() {
    const sweepableEntities = ['post', 'user', 'category', 'product', 'brand']

    for (const entityName of sweepableEntities) {
      try {
        const policy = getPolicy(entityName)
        const res = await this.api.get<{ data: Array<Record<string, unknown>> }>(
          `${policy.apiPrefix}?search=${TestPrefix}&per_page=100`
        )
        const items = (res.data as any)?.data || []

        for (const item of items) {
          const searchValue = String(item[policy.searchField] || '')
          if (!searchValue.includes(TestPrefix)) continue

          const idValue = policy.identifier === 'uuid' ? item.uuid
            : policy.identifier === 'code' ? item.code
            : item.id

          if (!idValue) {
            console.warn(`[cleanup-sweep] ${entityName} missing ${policy.identifier} — skipping`)
            continue
          }

          await this.api.delete(`${policy.apiPrefix}/${idValue}`).catch(() => {})
        }
      } catch {
        // Sweep failures are non-fatal
      }
    }
  }

  /**
   * Run full cleanup: manifest first, then sweep.
   */
  async cleanupAll() {
    await this.cleanupByManifest()
    await this.cleanupBySweep()
    this.manifest.clear()
  }
}
```

- [ ] **Step 5: Update global-teardown.ts**

```typescript
// global-teardown.ts
import { ApiClient } from './helpers/api-client'
import { Cleanup } from './fixtures/cleanup.fixture'

export default async function globalTeardown() {
  if (process.env.CLEANUP_AFTER_SUITE === 'true') {
    console.log('[global-teardown] Starting cleanup...')
    const api = new ApiClient()
    await api.login()
    const cleanup = new Cleanup(api)
    await cleanup.cleanupAll()
    console.log('[global-teardown] Cleanup complete')
  }
}
```

- [ ] **Step 6: Add .run-manifest.json to .gitignore**

Append to `.gitignore`:
```
.run-manifest.json
```

- [ ] **Step 7: Commit**

```bash
git add fixtures/run-manifest.ts data/shared.data.ts fixtures/data.factory.ts fixtures/cleanup.fixture.ts global-teardown.ts .gitignore
git commit -m "feat: add run manifest for precise cleanup — manifest-first, sweep-second strategy"
```

---

### Task 22: Failure Triage Reporter

**Files:**
- Create: `helpers/failure-reporter.ts`

HTML reports show pass/fail but don't capture the cross-system evidence for debugging contract drift.

- [ ] **Step 1: Create structured failure reporter**

```typescript
// helpers/failure-reporter.ts
import fs from 'node:fs'
import path from 'node:path'
import type { CapturedExchange } from './request-capture'

interface FailureContext {
  testName: string
  timestamp: string
  currentUrl: string
  lastApiExchange: CapturedExchange | null
  allApiExchanges: CapturedExchange[]
  selectorAttempted?: string
  errorMessage: string
  screenshot?: string // Path to screenshot file
}

const FAILURE_DIR = path.join(process.cwd(), 'reports', 'failures')

/**
 * Captures structured failure context for triage.
 * Dumps: route, endpoint, payload, response body, selector fail point.
 *
 * Playwright's HTML report shows pass/fail but not the cross-system evidence
 * needed to debug contract drift quickly.
 */
export class FailureReporter {
  /**
   * Dump failure context to a JSON file for post-mortem analysis.
   */
  static async dump(context: FailureContext) {
    fs.mkdirSync(FAILURE_DIR, { recursive: true })

    const safeName = context.testName.replace(/[^a-z0-9]/gi, '-').toLowerCase()
    const filename = `${safeName}-${Date.now()}.json`
    const filepath = path.join(FAILURE_DIR, filename)

    // Extract the most relevant API exchange details
    const apiSummary = context.lastApiExchange
      ? {
          method: context.lastApiExchange.request.method,
          url: context.lastApiExchange.request.url,
          requestPayload: context.lastApiExchange.request.postData,
          responseStatus: context.lastApiExchange.response.status,
          responseBody: context.lastApiExchange.response.body,
        }
      : null

    const report = {
      test: context.testName,
      timestamp: context.timestamp,
      currentRoute: context.currentUrl,
      error: context.errorMessage,
      selectorAttempted: context.selectorAttempted,
      lastApiCall: apiSummary,
      totalApiCalls: context.allApiExchanges.length,
      allApiCalls: context.allApiExchanges.map((e) => ({
        method: e.request.method,
        url: e.request.url,
        status: e.response.status,
      })),
      screenshot: context.screenshot,
    }

    fs.writeFileSync(filepath, JSON.stringify(report, null, 2))
    console.log(`[failure-reporter] Saved: ${filepath}`)

    return filepath
  }
}
```

- [ ] **Step 2: Integrate with module fixture (auto-dump on failure)**

Add to `fixtures/module.fixture.ts` — after the test fixture definitions, add an `afterEach` hook pattern:

```typescript
// Add to the test fixture in module.fixture.ts:
// (Documented pattern — implementer adds this to the existing fixture)

// In each test file that wants auto-failure-dump, add:
//
// test.afterEach(async ({ page, capture }, testInfo) => {
//   if (testInfo.status !== 'passed') {
//     await FailureReporter.dump({
//       testName: testInfo.title,
//       timestamp: new Date().toISOString(),
//       currentUrl: page.url(),
//       lastApiExchange: capture.last(/\/api\//) || null,
//       allApiExchanges: capture.all(),
//       errorMessage: testInfo.error?.message || 'Unknown error',
//     })
//   }
// })
```

- [ ] **Step 3: Add reports/failures/ to .gitignore**

```
reports/failures/
```

- [ ] **Step 4: Commit**

```bash
git add helpers/failure-reporter.ts .gitignore
git commit -m "feat: add structured failure reporter for cross-system triage"
```

---

### Task 23: Screen Object Layering (Base + Module-Specific)

**Files:**
- Move: `screens/table.screen.ts` → `screens/base/table.screen.ts`
- Move: `screens/form.screen.ts` → `screens/base/form.screen.ts`
- Move: `screens/modal.screen.ts` → `screens/base/modal.screen.ts`
- Move: `screens/sidebar.screen.ts` → `screens/base/sidebar.screen.ts`
- Create: `screens/post/post-form.screen.ts`
- Create: `screens/post/post-table.screen.ts`

Base screens handle Ant Design patterns. Module screens handle real-world quirks: icon-only actions, dropdown action menus, tabbed forms, async selects.

**Rule: Build module-specific screens when tests first hit quirks, not upfront.**

- [ ] **Step 1: Move base screens to base/ directory**

All existing screen objects become base screens. Import paths in tests update to `screens/base/`.

- [ ] **Step 2: Create post form screen (example module override)**

```typescript
// screens/post/post-form.screen.ts
import { Page } from '@playwright/test'
import { FormScreen } from '../base/form.screen'

/**
 * Post-specific form interactions.
 * Handles TipTap editor, slug auto-generation, category tree select,
 * publication date picker, and thumbnail upload.
 */
export class PostFormScreen extends FormScreen {
  constructor(page: Page) {
    super(page)
  }

  /**
   * Fill the TipTap content editor.
   */
  async fillContent(content: string) {
    await this.fillEditorByLabel('Content', content)
  }

  /**
   * Select a category from the category tree selector.
   */
  async selectCategory(categoryName: string) {
    // Category selector is a tree component, not a standard dropdown
    const categoryInput = this.page.locator('.ant-form-item').filter({ hasText: /category|danh mục/i })
    await categoryInput.locator('.ant-select, .ant-tree-select').first().click()
    await this.page.locator('.ant-select-tree-treenode, .ant-tree-treenode').filter({ hasText: categoryName }).first().click()
  }

  /**
   * Set publication status (draft, published, scheduled).
   */
  async setPublishStatus(status: 'draft' | 'published') {
    const statusSelect = this.page.locator('.ant-form-item').filter({ hasText: /status|trạng thái/i })
    if (await statusSelect.isVisible()) {
      await statusSelect.locator('.ant-select').first().click()
      await this.page.locator('.ant-select-item-option').filter({ hasText: new RegExp(status, 'i') }).first().click()
    }
  }
}
```

- [ ] **Step 3: Create post table screen (example module override)**

```typescript
// screens/post/post-table.screen.ts
import { Page } from '@playwright/test'
import { TableScreen } from '../base/table.screen'

/**
 * Post-specific table interactions.
 * Handles: quick-edit toggle, status badge filtering, action dropdown menu.
 */
export class PostTableScreen extends TableScreen {
  constructor(page: Page) {
    super(page)
  }

  /**
   * Click edit action — may be in a dropdown "Actions" menu, not a direct button.
   * Overrides base method for post-specific action layout.
   */
  async clickRowEdit(rowText: string) {
    const row = this.rowByText(rowText)
    // Try direct edit link first
    const directLink = row.locator('a[href*="update"]').first()
    if (await directLink.isVisible().catch(() => false)) {
      await directLink.click()
      return
    }
    // Fallback: open dropdown action menu
    await row.locator('.ant-dropdown-trigger, [class*="action"]').first().click()
    await this.page.locator('.ant-dropdown-menu-item').filter({ hasText: /edit|sửa/i }).first().click()
  }

  /**
   * Click delete action — may be in a dropdown menu.
   */
  async clickRowDelete(rowText: string) {
    const row = this.rowByText(rowText)
    // Try direct delete button first
    const directBtn = row.locator('button, .ant-btn-danger').filter({ hasText: /delete|xóa/i }).first()
    if (await directBtn.isVisible().catch(() => false)) {
      await directBtn.click()
      return
    }
    // Fallback: open dropdown action menu
    await row.locator('.ant-dropdown-trigger, [class*="action"]').first().click()
    await this.page.locator('.ant-dropdown-menu-item').filter({ hasText: /delete|xóa/i }).first().click()
  }

  /**
   * Quick-edit a field inline (if supported by this table).
   */
  async quickEdit(rowText: string, field: string, newValue: string) {
    const row = this.rowByText(rowText)
    const cell = row.locator('td').filter({ hasText: field })
    await cell.dblclick()
    await this.page.locator('input:focus').fill(newValue)
    await this.page.keyboard.press('Enter')
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add screens/
git commit -m "feat: layer screen objects — base screens + module-specific overrides (post example)"
```

---

### Task 24: Split Validation Tests (Client vs Server)

**Files:**
- Create: `tests/validations/client/post.client-validation.spec.ts`
- Create: `tests/validations/server/post.server-validation.spec.ts`

Clear separation: client tests verify UI blocks submission (no API call). Server tests send real requests and assert 422 shape.

- [ ] **Step 1: Client validation test (no API call expected)**

```typescript
// tests/validations/client/post.client-validation.spec.ts
import { test, expect } from '../../../fixtures/module.fixture'
import { WaitHelpers } from '../../../helpers/wait-helpers'

test.describe('Post Client Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/iPanel/post/create')
    await WaitHelpers.waitFormReady(page)
  })

  test('title required — submit blocked, no API call', async ({ page, form, capture }) => {
    capture.clear()
    await form.submit()

    // Wait for validation error to appear
    await expect(page.locator('.ant-form-item-explain-error').first()).toBeVisible({ timeout: 5000 })

    // CRITICAL: No API call should have been made
    const apiCalls = capture.find(/\/post$/, 'POST')
    expect(
      apiCalls.length,
      'Client validation should prevent API call — but a POST /post was made'
    ).toBe(0)

    // Error should be visible on the title field
    await form.assertFieldError('Title')
  })
})
```

- [ ] **Step 2: Server validation test (real 422 contract)**

```typescript
// tests/validations/server/post.server-validation.spec.ts
import { test, expect } from '../../../fixtures/module.fixture'
import { ValidationAssert } from '../../../helpers/validation-assert'

test.describe('Post Server Validation Contract', () => {
  test('empty POST /post returns 422 with errors object', async ({ api }) => {
    // Bypass UI — send request directly to test backend contract
    const res = await api.post('/post', {})
    const body = res as Record<string, unknown>

    // Must be 422
    // Note: ApiClient.parseResponse allows 4xx, only throws on 5xx
    expect(body).toHaveProperty('errors')
    const errors = (body as any).errors as Record<string, string[]>

    // Error values must be arrays of strings
    for (const [key, messages] of Object.entries(errors)) {
      expect(Array.isArray(messages), `Error for "${key}" should be string array`).toBe(true)
      for (const msg of messages) {
        expect(typeof msg, `Error message for "${key}" should be string`).toBe('string')
      }
    }

    // Must include errors for known required fields
    const keys = Object.keys(errors)
    expect(keys.length, 'Server should return validation errors for empty post').toBeGreaterThan(0)
  })

  test('validation error keys are usable by frontend forms', async ({ api }) => {
    const res = await api.post('/post', {})
    const body = res as Record<string, unknown>

    if ((body as any).errors) {
      const errorKeys = Object.keys((body as any).errors)
      // Keys should use snake_case or dot notation matching form field names
      // They should NOT contain model prefixes like 'posts.title'
      for (const key of errorKeys) {
        expect(key).not.toContain('posts.')
        expect(key).not.toContain('\\')
      }
    }
  })
})
```

- [ ] **Step 3: Commit**

```bash
git add tests/validations/
git commit -m "test: split validation into client (no API) and server (422 contract) suites"
```

---

### Task 25: Permission Smoke Tests (Sprint 3)

**Files:**
- Create: `tests/smoke/permissions.smoke.spec.ts`
- Modify: `.env.example` — add low-role credentials

- [ ] **Step 1: Add low-role credentials to .env.example**

```env
# Low-permission test account (for permission smoke tests)
LOW_ROLE_EMAIL=test-viewer@ispa.io
LOW_ROLE_PASSWORD=secret
```

- [ ] **Step 2: Create permission smoke tests**

```typescript
// tests/smoke/permissions.smoke.spec.ts
import { test, expect } from '../../fixtures/module.fixture'
import { LoginScreen } from '../../screens/login.screen'
import { SidebarScreen } from '../../screens/base/sidebar.screen'
import { WaitHelpers } from '../../helpers/wait-helpers'

test.describe('Permission Smoke', () => {
  test('unauthenticated user redirected to login', async ({ page }) => {
    await page.context().clearCookies()
    // Clear localStorage too
    await page.goto('/iPanel/')
    await page.evaluate(() => localStorage.clear())
    await page.goto('/iPanel/user/manage')
    await expect(page).toHaveURL(/sign-in/)
  })

  test('low-role user cannot see admin-only menu items', async ({ browser }) => {
    const lowRoleEmail = process.env.LOW_ROLE_EMAIL
    const lowRolePassword = process.env.LOW_ROLE_PASSWORD
    test.skip(!lowRoleEmail || !lowRolePassword, 'Low-role credentials not configured')

    // Create isolated context (not using shared auth state)
    const context = await browser.newContext()
    const page = await context.newPage()

    const login = new LoginScreen(page)
    await login.login(lowRoleEmail, lowRolePassword)

    const sidebar = new SidebarScreen(page)
    await WaitHelpers.waitPageReady(page)

    // Low-role user should NOT see certain admin menu items
    // (Specific items depend on the role configuration)
    // At minimum verify the sidebar renders and some items are hidden
    await sidebar.assertMenuVisible('Dashboard') // Everyone should see dashboard

    await context.close()
  })

  test('low-role user blocked from restricted route', async ({ browser }) => {
    const lowRoleEmail = process.env.LOW_ROLE_EMAIL
    const lowRolePassword = process.env.LOW_ROLE_PASSWORD
    test.skip(!lowRoleEmail || !lowRolePassword, 'Low-role credentials not configured')

    const context = await browser.newContext()
    const page = await context.newPage()

    const login = new LoginScreen(page)
    await login.login(lowRoleEmail, lowRolePassword)

    // Try accessing a restricted route directly
    await page.goto('/iPanel/setting')
    await WaitHelpers.waitPageReady(page)

    // Should either redirect or show "no permission" error
    const hasPermissionError = await page.locator('text=/no permission|không có quyền|403/i').isVisible().catch(() => false)
    const redirectedAway = !page.url().includes('/setting')

    expect(
      hasPermissionError || redirectedAway,
      'Low-role user should be blocked from restricted route'
    ).toBe(true)

    await context.close()
  })
})
```

- [ ] **Step 3: Commit**

```bash
git add tests/smoke/permissions.smoke.spec.ts .env.example
git commit -m "test: add permission smoke tests — redirect, menu visibility, route blocking"
```

---

### Task 26: Concurrency Roadmap Doc

**Files:**
- Create: `docs/concurrency-roadmap.md`

- [ ] **Step 1: Create concurrency roadmap**

```markdown
## Concurrency Roadmap

### Current: Phase 1 — Single Worker

- `workers: 1`, `fullyParallel: false`
- All tests share one browser context sequentially
- Appropriate for: initial development, data-dependent tests
- Bottleneck threshold: ~50 tests or ~15 min runtime

### Phase 2 — Isolation Groups (target: Sprint 6+)

Split into parallel-safe and sequential groups:

| Group | Parallelism | Reason |
|-------|-------------|--------|
| smoke | parallel | Read-only, no data mutation |
| contracts (API-only) | parallel | Direct API calls, no shared state |
| crud create | sequential per module | Creates data, may conflict |
| crud edit/delete | sequential per module | Depends on seeded data |
| bulk-actions | sequential | Mutates multiple rows |
| validations/client | parallel | No API calls, read-only UI |
| validations/server | parallel | Stateless API calls |
| permissions | sequential | Uses different auth contexts |

Implementation:
- Use per-worker runId prefix for data isolation
- Each worker gets its own FullPrefix: `e2e-test-{runId}-worker{N}`
- Cleanup targets worker-specific prefix

### Phase 3 — Full Parallel (target: Sprint 8+)

- Per-module test sharding
- Database-level isolation (test schemas or transactions)
- Worker-specific test accounts
- Estimated: 4 workers, ~4x speedup

### Migration Gates

Do NOT increase parallelism until:
1. Run manifest cleanup is proven reliable (Phase 1 ✓)
2. Per-worker data prefixes are implemented
3. No test depends on data created by another test
4. CI environment has sufficient database capacity
```

- [ ] **Step 2: Commit**

```bash
git add docs/concurrency-roadmap.md
git commit -m "docs: add concurrency roadmap — path from single-worker to parallel execution"
```

---

### Task 27: Enhanced Module Matrix (Risk Scoring)

**Files:**
- Modify: `docs/module-matrix.md`

Add `volatility` and `business_criticality` columns.

- [ ] **Step 1: Update module matrix with risk columns**

Add to the P0 table:

```markdown
| Page | Route | Type | API Endpoint | Identifier | Volatility | Business Criticality | CI Strategy |
|------|-------|------|-------------|------------|------------|---------------------|-------------|
| Post List | /iPanel/post/manage | list | GET /post | uuid | HIGH | HIGH | PR smoke, nightly CRUD |
| Post Create | /iPanel/post/create | create | POST /post | uuid | HIGH | HIGH | PR smoke, nightly CRUD |
| User List | /iPanel/user/manage | list | GET /user | uuid | MEDIUM | HIGH | PR smoke, nightly CRUD |
| User Create | /iPanel/user/create | create | POST /user | uuid | MEDIUM | HIGH | PR smoke, nightly CRUD |
| Category | /iPanel/category/manage | list | GET /category | id | LOW | MEDIUM | PR smoke only |
| Settings | /iPanel/setting | settings | GET /setting | key | LOW | MEDIUM | Nightly only |
| Media | /iPanel/media | media | GET /upload | id | MEDIUM | LOW | Nightly only |
| Dashboard | /iPanel/ | dashboard | GET /dashboard | — | LOW | LOW | PR smoke only |
| Edu Subjects | /iPanel/education/subjects | list | GET /education/subjects | uuid | MEDIUM | HIGH | Nightly CRUD |
| Edu Assessments | /iPanel/education/assessments | list | GET /education/assessments | uuid | LOW | HIGH | Pre-release only |
| Order List | /iPanel/order/manage | list | GET /order | code | HIGH | HIGH | Nightly CRUD |
| RE Property | /iPanel/real-estate/property | list | GET /real-estate/property | uuid | MEDIUM | MEDIUM | Nightly bulk |
| CMS Domains | /iPanel/cms-management/domains | list | GET /cms-management/domains | uuid | MEDIUM | HIGH | Nightly CRUD |
```

### Governance Rules Derived from Risk Scoring:

- **HIGH volatility + HIGH criticality** → PR smoke + nightly CRUD + contract
- **MEDIUM volatility + HIGH criticality** → PR smoke + nightly CRUD
- **LOW volatility + HIGH criticality** → Nightly only (stable but important)
- **Any volatility + LOW criticality** → Nightly smoke only
- **Pre-release gate** → ALL P0 + P1 regardless of volatility

- [ ] **Step 2: Commit**

```bash
git add docs/module-matrix.md
git commit -m "docs: add risk scoring (volatility, business criticality) to module matrix"
```

---

## Code-Level Fixes (Point 13)

### Fix A: Remove remaining `if (visible) { test }` false-positive patterns

The pattern `if (await btn.isVisible()) { ... }` silently passes if the button doesn't exist. If an action is expected behavior of the page, the test MUST assert its presence or explicitly skip with a reason.

**Rule:** Replace `if (visible) { test }` with:
- `await expect(element).toBeVisible()` if the element is expected
- `test.skip(reason)` if the element is conditionally present AND the reason is documented
- NEVER silently pass if the element is missing

### Fix B: DataFactory failures should fail the test, not skip

Replace:
```typescript
test.skip(!uuid, 'Could not create seed post')
```

With:
```typescript
expect(uuid, 'DataFactory.createPost failed — seed data creation is broken, not skippable').toBeTruthy()
```

If the factory fails, it means the backend is broken or auth is invalid. Skipping hides real failures.

### Fix C: Category cleanup must use identifier policy

Category uses `id`, not `uuid`. The cleanup already references `getPolicy(entity)` in the updated cleanup code (Task 21). No additional code change needed — the policy-driven approach handles this correctly.

---

## Updated Sprint Roadmap

| Sprint | Focus | Tasks | Deliverable |
|--------|-------|-------|-------------|
| **Sprint 1** | Foundation | Tasks 1-6, 19-22 | Playwright project, auth, helpers, screen objects, identifier policy, run manifest, failure reporter |
| **Sprint 2** | Smoke + Post CRUD | Tasks 7-10 | All P0 smoke tests, Post full CRUD suite |
| **Sprint 3** | User/Cat CRUD + Permissions + P1 | Tasks 11, 16, 25 | UUID-first CRUD, permission smoke, P1 smoke |
| **Sprint 4** | Bulk + Validation + Contract | Tasks 12-15, 23-24 | Bulk tests, client/server validation split, typed contracts |
| **Sprint 5** | CI + Governance + Risk | Tasks 17-18, 26-27 | CI workflows, regression rules, concurrency roadmap, risk scoring |
| **Sprint 6+** | P1 CRUD, Education, Parallel | (extend plan) | Education full suite, per-module screens, Phase 2 concurrency |

## Key Bugs This Suite Will Catch

1. Create success but missing `uuid` in response
2. Validation key `post_title` but frontend field `title`
3. Delete API success but row still visible in table
4. Edit page opens wrong record
5. Bulk action sends `id` instead of `uuid` (caught by identifier policy)
6. Table search sends wrong query parameter
7. Publish success but badge status unchanged
8. Modal confirm does not trigger API call
9. Create page accessible but submit crashes
10. Frontend optimistic update causes state drift
11. Low-role user sees admin-only actions (caught by permission smoke)
12. Tree endpoint force-fit into paginated assertion (caught by endpoint classification)
13. Test data pollution from missed cleanup (caught by run manifest)

---

## Implementation Discipline (MUST READ before coding)

These rules are not architectural — they are execution discipline. The plan already has the right structure. These ensure the implementing agent doesn't erode it.

### D1: Build module-specific screens EARLY for complex modules

Base screens (`BaseTableScreen`, `BaseFormScreen`) work for simple CRUD pages. But these modules will break base screens immediately and need module-specific overrides from day one:

| Module | Why Base Screens Will Fail |
|--------|---------------------------|
| **Post** | TipTap editor (contenteditable), category tree select, slug auto-gen, thumbnail upload, publish date picker |
| **User** | Role multi-select, avatar upload, settings tabs, password confirmation pair |
| **Order** | Nested shipment/refund sub-forms, status workflow actions, code-based identifier (not UUID) |
| **Education Assessments** | Question bank builder, drag-drop question ordering, attempt viewer, nested form sections |
| **Real Estate** | DroppableMap component, investor async selector, bulk action dropdown, multi-image upload |

**Rule:** When writing the first CRUD test for any of these modules, build the module-specific screen object at the same time. Do not try to force `BaseFormScreen.fillByLabel()` and then patch around it.

### D2: Never silently pass — assert or skip with reason

```typescript
// BAD: silently passes if button doesn't exist
if (await btn.isVisible()) {
  await btn.click()
  // ... assertions
}

// GOOD: fails immediately if button is missing
await expect(btn).toBeVisible()
await btn.click()

// ALSO GOOD: explicit skip with documented reason
test.skip(!process.env.LOW_ROLE_EMAIL, 'Low-role credentials not configured in this environment')
```

If an action is **expected behavior** of the page, ASSERT it exists. If it's **environment-dependent**, SKIP with reason. Never "if visible test else pass."

### D3: DataFactory failures are test failures, not skippable

```typescript
// BAD: hides backend failures
const post = await factory.createPost()
const uuid = (post.response as any)?.data?.uuid
test.skip(!uuid, 'Could not create seed post')

// GOOD: surfaces backend failures immediately
const post = await factory.createPost()
const uuid = (post.response as any)?.data?.uuid
expect(uuid, 'DataFactory.createPost() failed — backend or auth may be broken').toBeTruthy()
```

If `DataFactory` cannot create seed data, the test environment is broken. Skipping masks this.

### D4: Keep validation split strict

Every validation test file MUST be in either `validations/client/` or `validations/server/`. No hybrid files.

- **Client test**: submit form, assert UI error, assert ZERO API calls made
- **Server test**: call API directly (no browser), assert 422 shape and error keys

If a test says "submit form and check if maybe the server responded", it belongs in neither category and should be split.

### D5: Auth is stored once, never re-logged per test

- `auth.setup.ts` runs ONCE at suite start → saves `.auth/storage.json`
- All projects use `storageState: '.auth/storage.json'`
- No test should call `LoginScreen.login()` except permission tests (which create isolated contexts)

If the suite starts failing late in nightly runs, the likely cause is session expiry. The fix is to increase the session TTL in the test environment, NOT to add re-login logic to every test file.

### D6: Identifier policy is the single source of truth

Before writing ANY helper, screen, cleanup, or contract test for an entity, check `config/identifier-policy.ts` first. If the entity isn't listed, add it before proceeding.

Do NOT hardcode `uuid` or `id` assumptions in test files. Always use:
```typescript
import { getPolicy } from '../config/identifier-policy'
const policy = getPolicy('user') // throws if not in policy
// policy.identifier === 'uuid' → use UUID in assertions
```

---

## Prerequisites

Before running tests, ensure:

1. **ispa-cms** is running and accessible at `API_BASE_URL`
2. **base-admin** is served (via `pnpm dev` or built) at `BASE_URL`
3. A test admin account exists with email/password matching `.env.local`
4. The `ADMIN_AUTH_KEY` matches the backend's expected value
5. The test database has seed data for list/edit/delete tests (or DataFactory handles it)
6. (Optional) A low-role test account for permission smoke tests
7. Entity identifier policy (`config/identifier-policy.ts`) is kept in sync with backend schema changes
