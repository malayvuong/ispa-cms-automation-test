# Systematic Test Expansion Design

**Date:** 2026-03-19
**Approach:** Risk-weighted hybrid (Approach C)
**Scope:** 10 modules, ~25 new test files, 7 data files, 2 infrastructure updates

## Module Priority Order

| # | Module | Identifier | CRUD | Validation | Bulk |
|---|--------|-----------|------|------------|------|
| 1 | Product | uuid | create/edit/delete/list | name, sku, images, status | publish/unpublish/delete |
| 2 | Brand | uid | create/edit/delete/list | name, history, year_founded | - |
| 3 | Order | code | list, detail | order_code, total_amount, currency_code | - |
| 4 | RE Project | uuid | create/edit/delete/list | name, content, slugs | publish/unpublish/delete |
| 5 | RE Investor | uuid | create/edit/delete/list | name | - |
| 6 | RE Property | uuid | create/edit/delete/list | name, content, slugs | - |
| 7 | Edu Subject | uuid | create/edit/delete/list | code, name (unique) | - |
| 8 | Edu Instructor | uuid | create/edit/delete/list | name, status | - |
| 9 | Role | id | create/edit/delete/list | name | - |
| 10 | Language | id | create/edit/delete/list | name, path | - |

## New Files

### Data Generators (data/)
- `product.data.ts` — productCreateData(), productUpdateData()
- `brand.data.ts` — brandCreateData(), brandUpdateData()
- `order.data.ts` — orderCreateData()
- `real-estate.data.ts` — reProjectCreateData(), reInvestorCreateData(), rePropertyCreateData()
- `education.data.ts` — eduSubjectCreateData(), eduInstructorCreateData()
- `role.data.ts` — roleCreateData()
- `language.data.ts` — languageCreateData()

### CRUD Tests (tests/crud/)
- `product.create.spec.ts` — fill name/sku/status, submit, assert success
- `product.edit.spec.ts` — navigate to /iPanel/product/update/{uuid}, update, assert
- `product.delete.spec.ts` — seed via API, search, delete, assert removed
- `product.list.spec.ts` — pagination, search, sort
- `brand.crud.spec.ts` — combined create/edit/delete (simpler entity)
- `order.list.spec.ts` — list with status filtering, date range
- `order.detail.spec.ts` — seed via API, navigate to detail, assert data displayed
- `real-estate.project.crud.spec.ts` — create/edit/delete with investor selector
- `real-estate.investor.crud.spec.ts` — create/edit/delete
- `real-estate.property.crud.spec.ts` — create/edit/delete linked to project
- `education.subject.crud.spec.ts` — create/edit/delete with unique code/name
- `education.instructor.crud.spec.ts` — create/edit/delete
- `role.crud.spec.ts` — modal-based create/edit/delete on /iPanel/user/roles
- `language.crud.spec.ts` — create/edit/delete with switch toggles

### Server Validation Tests (tests/validations/server/)
- `product.server-validation.spec.ts` — empty POST /product returns 422
- `order.server-validation.spec.ts` — empty POST /order returns 422
- `real-estate.server-validation.spec.ts` — project + property validation
- `education.server-validation.spec.ts` — subject + instructor validation

### Bulk Action Tests (tests/bulk-actions/)
- `product.bulk.spec.ts` — publish/unpublish/delete
- `real-estate.project.bulk.spec.ts` — publish/unpublish/delete

## Infrastructure Changes

### fixtures/data.factory.ts
Add methods: createProduct(), createBrand(), createOrder(), createReProject(), createReInvestor(), createReProperty(), createEduSubject(), createEduInstructor(), createRole(), createLanguage()

### fixtures/cleanup.fixture.ts
Add to sweepableEntities: 'product', 'brand', 'order', 're-project', 're-investor', 're-property', 'edu-subject', 'edu-instructor', 'role', 'language'

## Test Patterns

All tests follow existing conventions:
- Import from `../../fixtures/module.fixture`
- Use `factory.create*()` for API seeding
- Use `capture.last()` for network assertions
- Use `table.waitLoaded()` for table readiness
- Use `UiAssert.assertSuccessToast()` for success feedback
- Use `ResponseContract` for API shape assertions
- Cleanup via manifest + sweep

## UI Navigation Paths

| Module | List Page | Create Page | Edit Page |
|--------|----------|-------------|-----------|
| Product | /iPanel/product/manage | /iPanel/product/create | /iPanel/product/update/{uuid} |
| Brand | /iPanel/product/brand/manage | /iPanel/product/brand/create | /iPanel/product/brand/update/{uid} |
| Order | /iPanel/order/manage | - (API only) | /iPanel/order/detail/{code} |
| RE Project | /iPanel/real-estate/manage | /iPanel/real-estate/create | /iPanel/real-estate/update/{uuid} |
| RE Investor | /iPanel/real-estate/investor | - (inline/modal) | - |
| RE Property | /iPanel/real-estate/property | /iPanel/real-estate/property/create | /iPanel/real-estate/property/update/{uuid} |
| Edu Subject | /iPanel/education/subjects | /iPanel/education/subject-form | /iPanel/education/subject-form?uuid={uuid} |
| Edu Instructor | /iPanel/education/instructors | /iPanel/education/instructor-profile | /iPanel/education/instructor-profile?uuid={uuid} |
| Role | /iPanel/user/roles | modal on same page | modal on same page |
| Language | /iPanel/language/manage | /iPanel/language/create | /iPanel/language/update/{id} |

## Deferred (Phase 2)
Contact, Email, Media/Upload, Menu, Widget, Settings — lower change frequency, same patterns.
