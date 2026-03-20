# Test Flow Report — iSPA CMS Automation Test

**Date:** 2026-03-20
**Total:** 213 tests | 64 files | 16 modules
**Stack:** Playwright 1.58 + TypeScript

---

## Table of Contents

1. [Auth Setup](#1-auth-setup)
2. [Smoke Tests](#2-smoke-tests)
3. [CRUD Tests](#3-crud-tests)
4. [Server Validation Tests](#4-server-validation-tests)
5. [Client Validation Tests](#5-client-validation-tests)
6. [Contract Tests](#6-contract-tests)
7. [Bulk Action Tests](#7-bulk-action-tests)
8. [Missing Flows & Proposals](#8-missing-flows--proposals)

---

## 1. Auth Setup

### FLOW: Authenticate Admin User
**File:** `tests/auth.setup.ts`
**Type:** Setup (runs before all tests)

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/auth/sign-in` | Login page loads |
| 2 | Fill username from env `ADMIN_USERNAME` | Input filled |
| 3 | Fill password from env `ADMIN_PASSWORD` | Input filled |
| 4 | Click submit button | POST `/api/v2/admin/auth/sign-in` fired |
| 5 | Assert response `status === 'success'` | Login succeeds |
| 6 | Save cookies + localStorage to `.auth/storage.json` | Auth state persisted for all tests |

**Status:** ✅ Pass

---

## 2. Smoke Tests

> Pattern: Navigate to page → Assert no sign-in redirect → Assert no console errors

### 2.1 MODULE: Dashboard

#### FLOW: Dashboard Page Load
**File:** `tests/smoke/dashboard.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/` | Dashboard loads |
| 2 | Assert `<body>` not empty | Page rendered |
| 3 | Assert "Sign in into your account" NOT visible | Not redirected to login |
| 4 | Assert no console errors | No JS errors |

**Status:** ✅ Pass

#### FLOW: Sidebar Navigation Visible
**File:** `tests/smoke/dashboard.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/` | Dashboard loads |
| 2 | Assert `.ant-layout-sider` or `.ant-menu` visible | Sidebar rendered |

**Status:** ✅ Pass

---

### 2.2 MODULE: Post

#### FLOW: Post List Page Load
**File:** `tests/smoke/post.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/manage` | Post list loads |
| 2 | Assert `.ant-table-wrapper` visible | Table rendered |
| 3 | Assert GET `/post` called, status < 400 | API returns data |
| 4 | Assert no console errors | No JS errors |

**Status:** ✅ Pass

#### FLOW: Post Create Page Load
**File:** `tests/smoke/post.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/create` | Create form loads |
| 2 | Assert `.ant-form` or `form` visible | Form rendered |
| 3 | Assert no console errors | No JS errors |

**Status:** ✅ Pass

#### FLOW: Post Edit Page Load
**File:** `tests/smoke/post.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create post via API factory | Post seeded |
| 2 | Navigate to `/iPanel/post/update/{uuid}` | Edit form loads |
| 3 | Assert form visible | Form rendered with data |

**Status:** ✅ Pass

---

### 2.3 MODULE: User

#### FLOW: User List Page Load
**File:** `tests/smoke/user.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/user/manage` | User list loads |
| 2 | Assert `.ant-table-wrapper` visible | Table rendered |
| 3 | Assert GET `/user` called, status < 400 | API returns data |
| 4 | Assert no console errors | No JS errors |

**Status:** ✅ Pass

#### FLOW: User Create Page Load
**File:** `tests/smoke/user.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/user/create` | Create form loads |
| 2 | Assert form visible | Form rendered |
| 3 | Assert no console errors | No JS errors |

**Status:** ✅ Pass

---

### 2.4 MODULE: Category

#### FLOW: Category List Page Load
**File:** `tests/smoke/category.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/category` | Category list loads |
| 2 | Assert `.ant-table-wrapper` visible | Table rendered |
| 3 | Assert not redirected to login | Authenticated |
| 4 | Assert no console errors | No JS errors |

**Status:** ✅ Pass

---

### 2.5 MODULE: Product

#### FLOW: Product List/Create/Brand/Dashboard Load
**File:** `tests/smoke/product.smoke.spec.ts`

| Page | URL | Assertions |
|------|-----|------------|
| Product List | `/iPanel/product/manage` | Not sign-in, body not empty, no errors |
| Product Create | `/iPanel/product/create` | Not sign-in, body not empty, no errors |
| Brand List | `/iPanel/product/brand` | Not sign-in, body not empty, no errors |
| Product Dashboard | `/iPanel/product/dashboard` | Not sign-in, body not empty, no errors |

**Status:** ✅ Pass (all 4)

---

### 2.6 MODULE: Order

#### FLOW: Order List/Create/Dashboard Load
**File:** `tests/smoke/order.smoke.spec.ts`

| Page | URL | Assertions |
|------|-----|------------|
| Order List | `/iPanel/order/manage` | Not sign-in, body not empty, no errors |
| Order Create | `/iPanel/order/create` | Not sign-in, body not empty, no errors |
| Order Dashboard | `/iPanel/order/dashboard` | Not sign-in, body not empty, no errors |

**Status:** ❌ Fail — Console error: `"Invalid settings format: Proxy(Object)"` (frontend bug in order module)

---

### 2.7 MODULE: Real Estate

#### FLOW: RE Project/Create/Property/Investor/Dashboard Load
**File:** `tests/smoke/real-estate.smoke.spec.ts`

| Page | URL | Assertions |
|------|-----|------------|
| Project List | `/iPanel/real-estate/manage` | Not sign-in, body not empty, no errors |
| Project Create | `/iPanel/real-estate/create` | Not sign-in, body not empty, no errors |
| Property List | `/iPanel/real-estate/property` | Not sign-in, body not empty, no errors |
| Investor List | `/iPanel/real-estate/investor` | Not sign-in, body not empty, no errors |
| RE Dashboard | `/iPanel/real-estate/dashboard` | Not sign-in, body not empty, no errors |

**Status:** ✅ Pass (all 5)

---

### 2.8 MODULE: Education

#### FLOW: Education Pages Load
**File:** `tests/smoke/education.smoke.spec.ts`

| Page | URL |
|------|-----|
| Subjects | `/iPanel/education/subjects` |
| Semesters | `/iPanel/education/semesters` |
| Instructors | `/iPanel/education/instructors` |
| Period Classes | `/iPanel/education/period-classes` |
| Assessments | `/iPanel/education/assessments` |
| Grades | `/iPanel/education/grades` |
| Research Periods | `/iPanel/education/research-periods` |

All assert: not sign-in, body not empty, no console errors.

**Status:** ✅ Pass (all 7)

---

### 2.9 MODULE: Contact

#### FLOW: Contact & Email Pages Load
**File:** `tests/smoke/contact.smoke.spec.ts`

| Page | URL |
|------|-----|
| Contact List | `/iPanel/contact/manage` |
| Email Inbox | `/iPanel/email/inbox` |

**Status:** ✅ Pass

---

### 2.10 MODULE: Media

#### FLOW: Media Page Load
**File:** `tests/smoke/media.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/media` | Media page loads |
| 2 | Assert body not empty, not redirected to login | Page rendered |

**Status:** ✅ Pass

---

### 2.11 MODULE: CMS Management

#### FLOW: CMS Management Pages Load
**File:** `tests/smoke/cms-management.smoke.spec.ts`

| Page | URL |
|------|-----|
| Dashboard | `/iPanel/cms-management` |
| Domains | `/iPanel/cms-management/domains` |
| Customers | `/iPanel/cms-management/customers` |
| Payments | `/iPanel/cms-management/payments` |
| Settings | `/iPanel/cms-management/settings` |

**Status:** ✅ Pass (all 5)

---

### 2.12 MODULE: Settings

#### FLOW: Settings Page Load
**File:** `tests/smoke/settings.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/setting` | Settings page loads |
| 2 | Assert body not empty, not redirected to login | Page rendered |

**Status:** ✅ Pass

---

### 2.13 MODULE: Permissions

#### FLOW: Unauthenticated Redirect
**File:** `tests/smoke/permissions.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Clear auth state (new context) | No cookies |
| 2 | Navigate to `/iPanel/user/manage` | Redirected to login |
| 3 | Assert "Sign in into your account" visible | Login page shown |

**Status:** ❌ Fail — Login page selector timeout (UI may have changed)

#### FLOW: Low-Role Menu Visibility
**File:** `tests/smoke/permissions.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Login as low-role user (env `LOW_ROLE_EMAIL`) | Authenticated |
| 2 | Navigate to `/iPanel/` | Dashboard loads |
| 3 | Assert "Dashboard" menu visible | Basic menu shown |
| 4 | Assert "Setting" menu NOT visible | Admin menu hidden |

**Status:** ❌ Fail — Login selector timeout

#### FLOW: Low-Role Route Blocking
**File:** `tests/smoke/permissions.smoke.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Login as low-role user | Authenticated |
| 2 | Navigate to `/iPanel/setting` | Restricted route |
| 3 | Assert permission denied text, redirect, or 403 | Access blocked |

**Status:** ❌ Fail — Login selector timeout

---

## 3. CRUD Tests

### 3.1 MODULE: Post

#### FLOW: Post Create — Valid Data
**File:** `tests/crud/post.create.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/create` | Create form loads |
| 2 | Fill title via slug-v3 input | Title filled, slug auto-generated |
| 3 | Tab out to trigger slug generation | Slug populated |
| 4 | Fill content in TipTap editor | Content entered |
| 5 | Wait for floating save button | Save button visible |
| 6 | Click save, intercept POST `/post` | API called |
| 7 | Assert response status < 400 | Create success |
| 8 | Assert success toast OR redirect to `/post/manage` | Feedback shown |

**API:** `POST /api/v2/admin/post`
**Status:** ✅ Pass

#### FLOW: Post Create — Missing Title Validation
**File:** `tests/crud/post.create.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/create` | Create form loads |
| 2 | Fill content only (no title) | Editor has content |
| 3 | Click save button | Submit attempted |
| 4 | Assert either: API returns 400+ OR frontend validation error visible | Validation blocks |

**Status:** ✅ Pass

#### FLOW: Post List — Paginated Data
**File:** `tests/crud/post.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/manage` | List loads |
| 2 | Wait for table loaded | Table rendered |
| 3 | Assert GET `/post` called | API called |
| 4 | Assert response has paginated shape | `{ data: { data: [], currentPage, total } }` |

**Status:** ✅ Pass

#### FLOW: Post List — Search
**File:** `tests/crud/post.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/manage`, wait table | List loads |
| 2 | Fill search input with "test" | Search term entered |
| 3 | Click Filter button or press Enter | Filter applied |
| 4 | Assert GET `/post` called with search params | Filtered request sent |

**Status:** ✅ Pass

#### FLOW: Post List — Pagination
**File:** `tests/crud/post.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to list, wait table | List loads |
| 2 | Check if page 2 button exists | Skip if single page |
| 3 | Click page 2 | Page change |
| 4 | Assert GET `/post` called | New page data loaded |

**Status:** ✅ Pass (or skipped if < 2 pages)

#### FLOW: Post List — Sort
**File:** `tests/crud/post.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to list, wait table | List loads |
| 2 | Click sortable column header | Sort triggered |
| 3 | Assert GET `/post` called | Sorted data loaded |

**Status:** ✅ Pass (or skipped if no sortable columns)

#### FLOW: Post Edit — Load & Update
**File:** `tests/crud/post.edit.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create post via API factory | Post seeded with UUID |
| 2 | Navigate to `/iPanel/post/update/{uuid}` | Edit form loads |
| 3 | Assert name input contains test data | Data hydrated |
| 4 | Update name field | New value entered |
| 5 | Click save, intercept PUT `/post/{uuid}` | API called |
| 6 | Assert response status < 400 | Update success |

**API:** `PUT /api/v2/admin/post/{uuid}`
**Status:** ✅ Pass

#### FLOW: Post Delete
**File:** `tests/crud/post.delete.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create post via API factory | Post seeded |
| 2 | Navigate to `/iPanel/post/manage` | List loads |
| 3 | Search for post by name | Post found in list |
| 4 | Assert row exists | Row visible |
| 5 | Click delete icon on row | Delete action menu |
| 6 | Click "Xóa" (Delete) confirm button | Confirm dialog |
| 7 | Assert DELETE `/post` called, status < 400 | Delete success |
| 8 | Assert row no longer exists | Row removed |

**API:** `DELETE /api/v2/admin/post/{uuid}`
**Status:** ✅ Pass

---

### 3.2 MODULE: User

#### FLOW: User Create — Valid Data (UUID-First)
**File:** `tests/crud/user.create.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/user/create` | Form loads |
| 2 | Fill name, username, email, password | Fields filled |
| 3 | Click save, intercept POST `/user` | API called |
| 4 | Assert status < 400 | Create success |
| 5 | Assert response contains UUID | UUID returned |
| 6 | Assert success toast or redirect | Feedback shown |

**API:** `POST /api/v2/admin/user`
**Status:** ✅ Pass

#### FLOW: User Create — Empty Form Validation
**File:** `tests/crud/user.create.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/user/create` | Form loads |
| 2 | Click save without filling | Submit attempted |
| 3 | Assert `.ant-form-item-explain-error` visible | Frontend validation shown |

**Status:** ✅ Pass

#### FLOW: User List — UUID in API Data
**File:** `tests/crud/user.create.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/user/manage` | List loads |
| 2 | Capture GET `/user` response | API response captured |
| 3 | Assert all items have `uuid` property | UUID-first verified |

**Status:** ✅ Pass

#### FLOW: User Edit — UUID URL
**File:** `tests/crud/user.edit.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create user via factory | User with UUID |
| 2 | Navigate to `/iPanel/user/update/{uuid}` | Edit loads |
| 3 | Assert URL contains UUID (not numeric ID) | UUID-first routing |
| 4 | Assert form visible | Data hydrated |

**Status:** ✅ Pass

#### FLOW: User Edit — Save Changes
**File:** `tests/crud/user.edit.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create user, navigate to edit page | Edit form loaded |
| 2 | Update name field | New value |
| 3 | Click save, intercept PUT `/user/{uuid}` | API called |
| 4 | Assert status < 400 | Update success |

**API:** `PUT /api/v2/admin/user/{uuid}`
**Status:** ✅ Pass

#### FLOW: User Delete
**File:** `tests/crud/user.delete.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create user via factory | User seeded |
| 2 | Navigate to `/iPanel/user/manage` | List loads |
| 3 | Click delete icon on row | Popconfirm shown |
| 4 | Click "Xóa" confirm | Delete confirmed |
| 5 | Assert DELETE `/user/{uuid}` called | UUID in URL |
| 6 | Assert status < 400 | Delete success |

**API:** `DELETE /api/v2/admin/user/{uuid}`
**Status:** ✅ Pass

---

### 3.3 MODULE: Category

#### FLOW: Category List
**File:** `tests/crud/category.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/post/category` | Page loads |
| 2 | Assert table visible | Table rendered |
| 3 | Assert GET `/category` called, status < 400 | Data loaded |

**Status:** ✅ Pass

#### FLOW: Category Create — Drawer with Slug
**File:** `tests/crud/category.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to category page | Page loads |
| 2 | Click create button | Drawer opens |
| 3 | Fill name, Tab out | Slug auto-generated via POST `/slug/check-slug` |
| 4 | Assert slug input populated | Slug filled |
| 5 | Close drawer | Drawer closed |

**Status:** ✅ Pass

#### FLOW: Category Edit — Drawer
**File:** `tests/crud/category.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to category page | Page loads |
| 2 | Click category name or edit icon | Drawer opens |
| 3 | Assert name input pre-filled | Data hydrated |
| 4 | Assert GET `/category/{id}` called | Edit data fetched |

**Status:** ✅ Pass

#### FLOW: Category Delete — Popconfirm
**File:** `tests/crud/category.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Click delete icon on last row | Popconfirm shown |
| 2 | Assert confirm/cancel buttons visible | Dialog rendered |
| 3 | Click cancel (safe — no deletion) | Dialog closed |

**Status:** ✅ Pass

---

### 3.4 MODULE: Product

#### FLOW: Product Create
**File:** `tests/crud/product.create.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/product/create` | Form loads |
| 2 | Fill name via slug-v3 input | Title + slug |
| 3 | Fill SKU field | SKU entered |
| 4 | Fill content in editor | Content entered |
| 5 | Click save, intercept POST `/product` | API called |
| 6 | Assert status < 400 | Create success |
| 7 | Assert success toast or redirect | Feedback |

**API:** `POST /api/v2/admin/product`
**Status:** ⚠️ Untested live — may fail if `images` field is required

#### FLOW: Product Edit
**File:** `tests/crud/product.edit.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create product via factory | Product seeded |
| 2 | Navigate to list, search, click edit | Edit page loads |
| 3 | Assert name input contains test data | Data hydrated |
| 4 | Update name, click save | PUT `/product/{uuid}` called |
| 5 | Assert status < 400 | Update success |

**API:** `PUT /api/v2/admin/product/{uuid}`
**Status:** ⚠️ Depends on factory success

#### FLOW: Product Delete
**File:** `tests/crud/product.delete.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create product via factory | Product seeded |
| 2 | Navigate to list, search, find row | Row visible |
| 3 | Click delete, confirm | Delete confirmed |
| 4 | Assert DELETE called, status < 400 | Delete success |
| 5 | Assert row removed | Row gone |

**Status:** ⚠️ Depends on factory success

#### FLOW: Product List — Paginated
**File:** `tests/crud/product.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/product/manage` | List loads |
| 2 | Assert GET `/product` called | API called |
| 3 | Assert paginated response shape | `current_page`, `total`, `per_page` |

**API:** `GET /api/v2/admin/product`
**Status:** ✅ Pass (after snake_case fix)

#### FLOW: Product List — Search
**File:** `tests/crud/product.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to list, fill search "test" | Search entered |
| 2 | Click Filter or Enter | Filter applied |
| 3 | Assert GET `/product` called | Filtered request |

**Status:** ✅ Pass

---

### 3.5 MODULE: Brand

#### FLOW: Brand List
**File:** `tests/crud/brand.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/product/brand/manage` | List loads |
| 2 | Assert GET `/brand` called | Data loaded |

**Status:** ⚠️ Untested live

#### FLOW: Brand Create
**File:** `tests/crud/brand.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/product/brand/create` | Form loads |
| 2 | Fill name, year_founded, history content | Fields filled |
| 3 | Click save, intercept POST `/brand` | API called |
| 4 | Assert status < 400, success toast | Create success |

**API:** `POST /api/v2/admin/brand`
**Status:** ⚠️ Untested live

#### FLOW: Brand Delete
**File:** `tests/crud/brand.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create brand via factory | Brand seeded |
| 2 | Search in list, find row | Row visible |
| 3 | Click delete, confirm | Delete confirmed |
| 4 | Assert DELETE `/brand` called, status < 400 | Delete success |
| 5 | Assert row removed | Row gone |

**Status:** ⚠️ Untested live

---

### 3.6 MODULE: Order

#### FLOW: Order List — Paginated
**File:** `tests/crud/order.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/manage` | List loads |
| 2 | Assert GET `/order` called | API called |
| 3 | Assert paginated response shape | Paginated data |

**Status:** ⚠️ May fail due to order console error

#### FLOW: Order List — Search
**File:** `tests/crud/order.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to list, search "E2E" | Search entered |
| 2 | Click Filter or Enter | Filter applied |
| 3 | Assert GET `/order` called | Filtered request |

**Status:** ⚠️ Untested live

#### FLOW: Order List — Status Filter
**File:** `tests/crud/order.list.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to list | List loads |
| 2 | Click status chip (pending/completed/paid) | Filter applied |
| 3 | Assert GET `/order` called | Filtered request |

**Status:** ⚠️ Skips if no chips found

#### FLOW: Order Detail — View
**File:** `tests/crud/order.detail.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create order via API factory | Order seeded |
| 2 | Navigate to `/iPanel/order/detail/{order_code}` | Detail loads |
| 3 | Assert order code text visible | Order data displayed |
| 4 | Assert GET `/order/{code}` called, status < 400 | Detail fetched |

**API:** `GET /api/v2/admin/order/{order_code}`
**Status:** ⚠️ Untested live

#### FLOW: Order Detail — Navigate from List
**File:** `tests/crud/order.detail.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create order, navigate to list | List loads |
| 2 | Search for order code | Order found |
| 3 | Click order code link | Navigate to detail |
| 4 | Assert URL matches `/order/detail/` | Detail page |

**Status:** ⚠️ Untested live

---

### 3.6b MODULE: Order Settings & Config

> **Architecture Reference:** `app/Console/Commands/SyncOrderSettingCommand.php`
> Settings stored in `settings` table with key pattern: `{group}.{parent_group}.{key}`
> Frontend loads via `GET /setting?type=order,payment` → groups by `input_setting.parent_group`
> Saves via `PUT /setting/{id}/quick` (immediate sync per field)

#### Settings Group Map

| parent_group | Sub-groups | Setting Count | Key Settings |
|-------------|-----------|---------------|-------------|
| **product** | — | 5 | default_product_visibility, allow_guest_view_price, auto_generate_sku, default_tax_rate, default_inventory_warning_level |
| **order** | notification | 12 | enable, prefix, auto_expire_minutes, min/max_amount, require_user_login, allow_guest_checkout, requires_shipping, tracking_enabled, max_items, notes_enabled + 5 notification toggles |
| **coupon** | — | 5 | enable_coupons, allow_stackable_coupon, auto_apply_best_coupon, minimum_order_value_for_coupon, code_prefix |
| **invoice** | — | 5 | enable_invoice_generation, provider (e-invoice/manual), send_to_email, expiration_days, require_tax_code |
| **refund** | — | 5 | enable_refund, method_default (original/store_credit), max_refund_days_after_purchase, require_reason_for_refund, approval_required |
| **payment** | vnpay, zalopay, momo, stripe | 20+ | enable, allow_bank_transfer, allow_cod, currency, default_gateway (cod/bank/momo/stripe/vnpay/zalopay), gateway credentials per provider |
| **shipment** | — | 4 | default_carrier, auto_send_tracking_email, carrier_webhook_url, default_package_dimensions |
| **tax** | — | 4 | enabled, default_tax_percentage, show_tax_in_invoice, inclusive_price |
| **display** | — | 2 | currency_symbol_position (before/after), default_product_sorting (newest/price/rating) |
| **logistics** | ghn, ghtk, viettelpost, dhl, ups, fedex | 40+ | Per-carrier: enabled, token, auto_create_order, default_service, webhook_url, pickup_address |

#### FLOW: Order Config — Load Product Settings
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/product` | Config page loads |
| 2 | Assert GET `/setting?type=order` called | Settings fetched |
| 3 | Assert product settings rendered (5 items) | Fields visible |
| 4 | Assert `default_product_visibility` has select with options (published/pending/draft) | Select rendered |
| 5 | Assert `allow_guest_view_price` has toggle switch | Boolean switch visible |

**API:** `GET /api/v2/admin/setting?type=order`
**Status:** 🆕 Not yet written

#### FLOW: Order Config — Load Order Settings
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/order` | Config page loads |
| 2 | Assert order settings rendered | Fields visible |
| 3 | Assert `enable` toggle visible | Boolean switch |
| 4 | Assert `prefix` text input visible | Text field |
| 5 | Assert notification sub-group section visible | Sub-group header |
| 6 | Assert notification toggles: admin_on_new_order, user_on_status_change | Toggle switches |

**Status:** 🆕 Not yet written

#### FLOW: Order Config — Load Payment Settings with Sub-groups
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/payment` | Config page loads |
| 2 | Assert payment settings rendered | Fields visible |
| 3 | Assert `enable` toggle visible | Boolean switch |
| 4 | Assert `default_gateway` select with options (cod/bank/momo/stripe) | Select rendered |
| 5 | Assert `currency` select with 16 currency options (VND, USD, EUR...) | Multi-option select |
| 6 | Assert VNPay sub-group section visible | Sub-group: tmn_code, hash_secret, url, sandbox_mode |
| 7 | Assert ZaloPay sub-group section visible | Sub-group: app_id, key1, key2, endpoint |
| 8 | Assert MoMo sub-group section visible | Sub-group: partner_code, access_key, secret_key |
| 9 | Assert Stripe sub-group section visible | Sub-group: publishable_key, secret, test keys |

**Status:** 🆕 Not yet written

#### FLOW: Order Config — Load Logistics Settings
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/logistics` | Config page loads |
| 2 | Assert `available_carriers` multi-select visible | Multi-select with GHN/GHTK/VTP/DHL/UPS/FedEx |
| 3 | Assert GHN sub-group visible | ghn_enabled, ghn_token, ghn_shop_id, ghn_auto_create_order |
| 4 | Assert GHTK sub-group visible | ghtk_enabled, ghtk_token |
| 5 | Assert Viettel Post sub-group visible | vtp_enabled, vtp_token, vtp_customer_code |
| 6 | Assert DHL sub-group visible | dhl_enabled, dhl_token, dhl_account_number |

**Status:** 🆕 Not yet written

#### FLOW: Order Config — Save Setting (Immediate Sync)
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/order` | Config page loads |
| 2 | Find a boolean toggle (e.g., `notes_enabled`) | Toggle visible |
| 3 | Click toggle to change value | Value toggled |
| 4 | Assert PUT `/setting/{id}/quick` called | Immediate save fired |
| 5 | Assert response status < 400 | Save success |
| 6 | Reload page | Page reloads |
| 7 | Assert toggle reflects saved value | Value persisted |

**API:** `PUT /api/v2/admin/setting/{id}/quick`
**Status:** 🆕 Not yet written

#### FLOW: Order Config — Load Refund Settings
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/refund` | Config page loads |
| 2 | Assert `enable_refund` toggle visible | Boolean switch |
| 3 | Assert `method_default` select (original/store_credit) | Select rendered |
| 4 | Assert `max_refund_days_after_purchase` number input | Number field with value 30 |
| 5 | Assert `require_reason_for_refund` toggle | Boolean switch |
| 6 | Assert `approval_required` toggle | Boolean switch |

**Status:** 🆕 Not yet written

#### FLOW: Order Config — Load Invoice Settings
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/invoice` | Config page loads |
| 2 | Assert `enable_invoice_generation` toggle visible | Boolean switch |
| 3 | Assert `provider` select (e-invoice/manual) | Select rendered |
| 4 | Assert `expiration_days` number input | Number field |

**Status:** 🆕 Not yet written

#### FLOW: Order Config — Load Coupon Settings
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/coupon` | Config page loads |
| 2 | Assert `enable_coupons` toggle visible | Boolean switch |
| 3 | Assert `allow_stackable_coupon` toggle | Boolean switch |
| 4 | Assert `minimum_order_value_for_coupon` number input | Number field |

**Status:** 🆕 Not yet written

#### FLOW: Order Config — Load Tax Settings
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config/tax` | Config page loads |
| 2 | Assert `enabled` toggle visible | Boolean switch |
| 3 | Assert `default_tax_percentage` number input | Number field |
| 4 | Assert `inclusive_price` toggle | Boolean switch |

**Status:** 🆕 Not yet written

#### FLOW: Order Config — Email Template Management
**File:** `tests/crud/order-config.spec.ts` *(proposed)*

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/order/config-email` | Email config loads |
| 2 | Assert GET `/email-template?group=order` called | Templates fetched |
| 3 | Assert template list visible | Templates rendered |
| 4 | Click on a template | Template editor opens |
| 5 | Assert template content editable | Content area visible |
| 6 | Assert template variables extracted (e.g., `{{order_code}}`) | Variables listed |

**API:** `GET /api/v2/admin/email-template`
**Status:** 🆕 Not yet written

---

### 3.7 MODULE: Real Estate

#### FLOW: RE Project List
**File:** `tests/crud/real-estate.project.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/real-estate/manage` | List loads |
| 2 | Assert GET `/real-estate/project` called | Data loaded |
| 3 | Assert paginated shape | Paginated response |

**Status:** ⚠️ Untested live

#### FLOW: RE Project Create
**File:** `tests/crud/real-estate.project.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/real-estate/create` | Form loads |
| 2 | Fill name, content in editor | Fields filled |
| 3 | Click save, intercept POST `/real-estate/project` | API called |
| 4 | Assert status < 400 | Create success |

**API:** `POST /api/v2/admin/real-estate/project`
**Status:** ⚠️ Untested live

#### FLOW: RE Project Delete
**File:** `tests/crud/real-estate.project.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Create via factory, search in list | Row visible |
| 2 | Click delete, confirm | Delete confirmed |
| 3 | Assert DELETE called, status < 400 | Delete success |
| 4 | Assert row removed | Row gone |

**Status:** ⚠️ Untested live

#### FLOW: RE Investor List + Create + Delete
**File:** `tests/crud/real-estate.investor.crud.spec.ts`

| Steps | Same pattern as above for `/iPanel/real-estate/investor` |
|-------|----------------------------------------------------------|

**API:** `/api/v2/admin/real-estate/investor`
**Status:** ⚠️ Untested live

#### FLOW: RE Property Create + Delete
**File:** `tests/crud/real-estate.property.crud.spec.ts`

| Steps | Same pattern for `/iPanel/real-estate/property` |
|-------|--------------------------------------------------|

**API:** `/api/v2/admin/real-estate/property`
**Status:** ⚠️ Untested live

---

### 3.8 MODULE: Education

#### FLOW: Subject List + Create + Delete
**File:** `tests/crud/education.subject.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | List: Navigate `/iPanel/education/subjects`, assert table, GET called | List loads |
| 2 | Search: Fill search, assert GET called | Filter works |
| 3 | Create: Factory `createEduSubject()`, search in list | Row visible |
| 4 | Delete: Click delete, confirm, assert DELETE called | Row removed |

**API:** `/api/v2/admin/education/subjects`
**Status:** ⚠️ Untested live

#### FLOW: Instructor List + Create + Delete
**File:** `tests/crud/education.instructor.crud.spec.ts`

Same pattern for `/iPanel/education/instructors`.

**API:** `/api/v2/admin/education/instructors`
**Status:** ⚠️ Untested live

---

### 3.9 MODULE: Role

#### FLOW: Role List + Modal Create + Delete
**File:** `tests/crud/role.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/iPanel/user/roles` | Role list loads |
| 2 | Assert GET `/role` called | Data loaded |
| 3 | Click add button → modal opens | Modal visible |
| 4 | Fill role name in modal input | Name entered |
| 5 | Click OK/Save in modal | POST `/role` called |
| 6 | Assert status < 400 | Create success |

**Note:** Roles use modal-based CRUD, not separate pages.
**Status:** ⚠️ Untested live

---

### 3.10 MODULE: Language

#### FLOW: Language List + Create + Delete
**File:** `tests/crud/language.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | List: Navigate `/iPanel/language/manage` | List loads |
| 2 | Create: Navigate `/iPanel/language/create`, fill name + path | Form filled |
| 3 | Click save, intercept POST `/language` | API called |
| 4 | Delete: Find in list, click delete, confirm | Delete success |

**API:** `/api/v2/admin/language`
**Status:** ⚠️ Untested live

---

### 3.11 MODULE: Contact

#### FLOW: Contact List + Search + Create + Delete
**File:** `tests/crud/contact.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | List: Navigate `/iPanel/contact/manage` | List loads |
| 2 | Search: Fill search, assert GET called | Filter works |
| 3 | Create: Factory `createContact()`, search | Row visible |
| 4 | Delete: Click delete, confirm, assert row removed | Delete success |

**API:** `/api/v2/admin/contact`
**Status:** ⚠️ Untested live

---

### 3.12 MODULE: Email

#### FLOW: Email Inbox + Compose + Create + Delete
**File:** `tests/crud/email.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Inbox: Navigate `/iPanel/contact/all-email`, assert table | Inbox loads |
| 2 | Compose: Navigate `/iPanel/contact/compose`, assert form | Form loads |
| 3 | Create: Factory `createEmail()`, verify in list | Email created |
| 4 | Delete: Find in list, click delete, confirm | Delete success |

**API:** `/api/v2/admin/email`
**Status:** ⚠️ Untested live

---

### 3.13 MODULE: Media

#### FLOW: Media List + Dashboard + Filter + Banner + Gallery
**File:** `tests/crud/media.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate `/iPanel/media/manage` | Media center loads |
| 2 | Assert GET `/upload` called | API called |
| 3 | Dashboard: Navigate, assert GET `/upload/dashboard` | Stats loaded |
| 4 | Type filter: Click image tab/select | Filtered GET called |
| 5 | Banner: Navigate `/iPanel/media/banner`, table loads | Banner list |
| 6 | Gallery: Navigate `/iPanel/media/gallery/manage`, table loads | Gallery list |

**Note:** No file upload test (requires multipart form data).
**Status:** ⚠️ Untested live

---

### 3.14 MODULE: Menu

#### FLOW: Menu List + Create + Delete
**File:** `tests/crud/menu.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate `/iPanel/setting/menu` | List loads |
| 2 | Create via factory, verify in list | Menu created |
| 3 | Delete: Click delete, confirm | Delete success |

**API:** `/api/v2/admin/menu`
**Status:** ⚠️ Untested live

---

### 3.15 MODULE: Widget

#### FLOW: Widget List + Search + Create + Delete
**File:** `tests/crud/widget.crud.spec.ts`

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate `/iPanel/setting/widget` | List loads |
| 2 | Search: Fill search "test" | Filter applied |
| 3 | Create via factory, verify in list | Widget created |
| 4 | Delete: Click delete, confirm | Delete success |

**API:** `/api/v2/admin/widget`
**Status:** ⚠️ Untested live

---

### 3.16 MODULE: Settings

#### FLOW: Settings Pages Load + Cache Clear + Modules
**File:** `tests/crud/setting.crud.spec.ts`

| Page | URL | Assertion |
|------|-----|-----------|
| Basic | `/iPanel/setting/basic` | GET `/setting` called |
| Email | `/iPanel/setting/email` | GET `/setting` called |
| Social | `/iPanel/setting/social` | Main content visible |
| Advanced | `/iPanel/setting/advanced` | Main content visible |
| Cache | `/iPanel/setting/cache` | Clear cache button + POST |
| Modules | `/iPanel/setting/modules` | GET `/utilities/modules` called |
| Homepage | `/iPanel/setting/homepage` | GET `/setting/homepage` called |

**Status:** ⚠️ Untested live

---

## 4. Server Validation Tests

> Pattern: POST empty body to API → Assert `{ status: "error", error_code: "VALIDATION_FAILED", message: string[] }`
> Exception: Education module uses standard Laravel 422 `{ message, errors: { field: [...] } }`

| Module | File | Tests | Required Fields Checked | Status |
|--------|------|-------|------------------------|--------|
| Post | `post.server-validation.spec.ts` | 5 | title (via message text) | ✅ Pass |
| Product | `product.server-validation.spec.ts` | 4 | name, sku, duplicate sku | ✅ Pass |
| Order | `order.server-validation.spec.ts` | 4 | order_code, total_amount, currency_code | ✅ Pass |
| Real Estate | `real-estate.server-validation.spec.ts` | 6 | project: name; property: name, direction, bedrooms | ✅ Pass |
| Education | `education.server-validation.spec.ts` | 5 | subject: code, name; instructor: name, status | ✅ Pass |
| Contact | `contact.server-validation.spec.ts` | 3 | name, email, mobile | ✅ Pass |
| Email | `email.server-validation.spec.ts` | 3 | subject, name, email, content | ✅ Pass |
| Menu | `menu.server-validation.spec.ts` | 3 | name, group_key, language_id, status | ✅ Pass |
| Widget | `widget.server-validation.spec.ts` | 3 | name, template (min 1) | ✅ Pass |
| Setting | `setting.server-validation.spec.ts` | 3 | group_name, name, type | ✅ Pass |

**Total:** 39 tests
**Note:** All pass individually; batch runs may hit API rate limit (500 req/min)

---

## 5. Client Validation Tests

| Module | File | Tests | What's Tested | Status |
|--------|------|-------|---------------|--------|
| Post | `post.client-validation.spec.ts` | 2 | Title required blocks submit without API call; inline errors shown | ✅ Pass |

**Missing:** No client validation tests for User, Product, Order, or other modules.

---

## 6. Contract Tests

### FLOW: UUID-First Create Response
**File:** `tests/contracts/uuid-first.spec.ts`

| Test | Entity | Assertion |
|------|--------|-----------|
| User create returns UUID | User | POST `/user` → response has `uuid` matching UUID regex |
| Post create returns UUID | Post | POST `/post` → response has `uuid` matching UUID regex |
| User list items all have UUIDs | User | GET `/user` → all items have `uuid` |
| Post list items all have UUIDs | Post | GET `/post` → all items have `uuid` |

**Status:** ✅ Pass

### FLOW: List Pagination Contract
**File:** `tests/contracts/list-contract.spec.ts`

| Test | Entity | Assertion |
|------|--------|-----------|
| GET /post paginated shape | Post | Response has `data.data[]`, `currentPage`, `total`, `perPage` |
| GET /user paginated shape | User | Same shape |
| GET /category list/tree shape | Category | Array of `{id, name}` or paginated |

**Status:** ✅ Pass

### FLOW: Validation Error Contract
**File:** `tests/contracts/validation-contract.spec.ts`

| Test | Entity | Assertion |
|------|--------|-----------|
| post validation shape | Post | `{ status: "error", error_code: "VALIDATION_FAILED", message: string[] }` |
| user validation shape | User | Same shape |
| category validation shape | Category | Same shape |

**Status:** ✅ Pass

### FLOW: Bulk Response Contract
**File:** `tests/contracts/bulk-response.spec.ts`

| Test | Method | Assertion |
|------|--------|-----------|
| post create | POST `/post` | `status: "success"` |
| post update | PUT `/post/{id}` | `status: "success"` |
| post delete | DELETE `/post/{uuid}` | `status: "success"` |
| user delete | DELETE `/user/{uuid}` | `status: "success"` |

**Status:** ✅ Pass

---

## 7. Bulk Action Tests

### FLOW: Post Bulk Actions
**File:** `tests/bulk-actions/post.bulk.spec.ts` (original)

| Test | Steps Summary | Status |
|------|---------------|--------|
| Buttons disabled when no rows selected | Check "Selected: 0", delete disabled | ✅ |
| Selecting rows enables buttons | Select row, check count > 0, buttons enabled | ✅ |
| Bulk delete soft-deletes posts | Create 2 posts, select, delete, confirm, verify DELETE called | ✅ |
| Bulk unpublish | Create published post, select, unpublish, confirm | ✅ |
| Bulk publish | Create draft post, select, publish, confirm | ✅ |
| Select all selects visible rows | Create 2 posts, click select-all, verify count >= 2 | ✅ |

### FLOW: Real Estate Bulk Actions (Property)
**File:** `tests/bulk-actions/real-estate.bulk.spec.ts` (original)

| Test | Steps Summary | Status |
|------|---------------|--------|
| Buttons disabled when no rows | Check disabled state | ✅ |
| Selecting rows enables buttons | Select, verify enabled | ✅ |
| Select all | Click select-all checkbox | ✅ |
| Bulk publish | Select, publish, confirm | ✅ |
| Bulk unpublish | Select, unpublish, confirm | ✅ |
| Bulk delete | Select, delete, confirm | ✅ |
| Payload contains ids array | Verify request body has `ids: [...]` | ✅ |

### FLOW: Product Bulk Actions
**File:** `tests/bulk-actions/product.bulk.spec.ts`

| Test | Steps Summary | Status |
|------|---------------|--------|
| Buttons disabled when no rows | Check disabled state | ⚠️ |
| Selecting rows enables buttons | Select, verify enabled | ⚠️ |
| Bulk delete | Create 2, select all, delete, confirm | ⚠️ |
| Bulk unpublish | Create published, select, unpublish | ⚠️ |

### FLOW: RE Project Bulk Actions
**File:** `tests/bulk-actions/real-estate.project.bulk.spec.ts`

| Test | Steps Summary | Status |
|------|---------------|--------|
| Selecting enables buttons | Select row | ⚠️ |
| Bulk delete projects | Create 2, select, delete, confirm | ⚠️ |
| Bulk publish projects | Create draft, select, publish, confirm | ⚠️ |

---

## 8. Missing Flows & Proposals

### HIGH PRIORITY — Missing CRUD Flows

| Module | Missing Flow | Proposal |
|--------|-------------|----------|
| **Product** | Create via UI with image upload | Need file upload fixture; skip if images required |
| **Order** | Create via UI | Order create page is stub; keep API-only create |
| **Order** | Cancel/Complete actions | Navigate to detail, click cancel/complete button, assert status change |
| **Order** | Refund flow | Create order → detail → create refund → assert refund recorded |
| **Order** | Shipment flow | Create order → detail → create shipment → ship → deliver |
| **Order Config** | All 10 config page flows | See section 3.6b — 10 flows documented, need implementation |
| **User** | Password reset | Edit user → click password button → fill → assert PUT `/user/{uuid}/password` |
| **User** | Role assignment | Edit user → change role → save → verify role in list |
| **Category** | Actual create + save | Currently only tests drawer open; should complete the save flow |
| **Category** | Drag & reorder | Test priority reorder via PUT `/category/{id}/priority` |

### MEDIUM PRIORITY — Missing Feature Flows

| Module | Missing Flow | Proposal |
|--------|-------------|----------|
| **Post** | Quick update (inline edit) | Double-click cell → type → Enter → assert PUT `/post/{uuid}/quick` |
| **Post** | Status toggle switch | Click switch in list → assert quick update called |
| **Product** | Variant management | Create product → add variant → assert variant in response |
| **Education** | Assessment CRUD | Create/edit/delete assessments via `/iPanel/education/assessments` |
| **Education** | Period Class CRUD | CRUD for `/iPanel/education/period-classes` |
| **Education** | Timetable CRUD | CRUD for `/iPanel/education/timetables` |
| **Education** | Research Period CRUD | CRUD for `/iPanel/education/research-periods` |
| **Language** | Switch toggles | Click for_web/for_adm switches → assert quick update |
| **Settings** | Save settings batch | Change a setting → click Save → assert POST `/setting/save` |
| **Widget** | Template management | Create widget → manage templates → assert CRUD |
| **Menu** | Nested item management | Create menu → add nested items → verify recursive structure |

### LOW PRIORITY — Missing Validation Flows

| Module | Missing Flow | Proposal |
|--------|-------------|----------|
| **Product** | Client-side validation | Test form blocks submit without name/SKU |
| **Order** | Client-side validation | Test form blocks submit without order_code |
| **User** | Duplicate email rejection | POST user with existing email → assert error |
| **Role** | Duplicate name rejection | POST role with existing name → assert error |

### CROSS-CUTTING — Missing Contract Flows

| Contract | Missing | Proposal |
|----------|---------|----------|
| UUID-first for Product | Product create returns UUID | Add to uuid-first.spec.ts |
| UUID-first for RE entities | RE Project/Investor/Property UUID assertions | Add to uuid-first.spec.ts |
| UUID-first for Education | Subject/Instructor UUID assertions | Add to uuid-first.spec.ts |
| List pagination for all modules | Product/Order/RE/Education list shapes | Add to list-contract.spec.ts |

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Tested and passing against live environment |
| ❌ | Tested and failing (known issue) |
| ⚠️ | Written but not yet verified against live environment |

---

*Report generated 2026-03-20. Review each flow and edit as needed — any changes will be reflected in the next test implementation cycle.*
