# Cross-System Invariants

Rules that MUST hold true across the entire iSPA CMS admin interface. Each invariant is enforced by one or more contract tests in `tests/contracts/`.

---

## UUID-First Invariants

### 1. UUID-First Create Response

Any create operation on a UUID-first entity MUST return `data.uuid` in the response body. The UUID MUST be a valid v4 UUID.

**Applies to:** User, Post, Education (Subjects, Instructors, Period Classes, Assessments, Research Periods), CMS Management (Domains, Customers), Real Estate (all entities), Ecommerce (Customer Profile), Product.

**Enforced by:** `tests/contracts/uuid-first.spec.ts`

### 2. UUID-First Routing

Edit and detail URLs for UUID-first entities MUST use UUID in the route parameter, never numeric ID.

- Correct: `/iPanel/post/update/550e8400-e29b-41d4-a716-446655440000`
- Wrong: `/iPanel/post/update/42`

**Enforced by:** `tests/contracts/uuid-first.spec.ts`

---

## Validation Invariants

### 3. Validation Key Match

Backend validation error keys MUST match the frontend form field `name` attributes. If the backend returns `errors.post_title`, the frontend form field must be named `post_title`.

A mismatch means the error message won't display next to the correct field.

**Enforced by:** `tests/contracts/validation-contract.spec.ts`

---

## CRUD Invariants

### 4. Delete Reflects in UI

After a successful delete API response (200/204), the deleted row MUST disappear from the table without requiring a manual page refresh.

**Enforced by:** CRUD delete specs (e.g., `tests/crud/post.delete.spec.ts`)

### 5. Edit Hydration

When opening an edit page, the form MUST be populated with the CORRECT record's data. The loaded data must match the record identified by the URL parameter (UUID, ID, or code).

**Enforced by:** CRUD edit specs (e.g., `tests/crud/post.edit.spec.ts`)

---

## Bulk Action Invariants

### 6. Bulk Action Payload Identifier

Bulk action requests MUST send the correct identifier type:
- UUID for UUID-first entities
- Numeric ID for ID-based entities
- Code for code-based entities (e.g., Order)

Sending the wrong identifier type causes silent failures or wrong-record operations.

**Enforced by:** `tests/contracts/bulk-response.spec.ts`

### 7. Bulk Action Table Refresh

After a successful bulk action, the table MUST refresh and reflect the change:
- Deleted rows disappear
- Status changes are visible
- Selection is cleared

**Enforced by:** Bulk action specs (e.g., `tests/bulk-actions/post.bulk.spec.ts`)

---

## Response Shape Invariants

### 8. Paginated List Contract

All list endpoints MUST return this shape:

```json
{
  "data": {
    "data": [...],
    "current_page": 1,
    "total": 100,
    "per_page": 15
  }
}
```

**Enforced by:** `tests/contracts/paginated-list.spec.ts`

### 9. Mutation Success Contract

Successful create, update, and delete operations MUST return a response that includes a success indicator and the affected entity data (for create/update).

**Enforced by:** `tests/contracts/mutation-success.spec.ts`

---

## UI Feedback Invariants

### 10. Success Toast on Mutation

Every successful create, update, or delete operation MUST show a success toast/notification in the UI.

**Enforced by:** UI assertions in CRUD specs (`helpers/ui-assert.ts`)

### 11. Error Toast on Failure

API errors (4xx, 5xx) MUST show an error toast/notification in the UI. Silent failures are not acceptable.

**Enforced by:** Validation specs and error-path tests

### 12. No Phantom Success

If the UI shows a "success" indicator (toast, redirect) but the API returned an error response, this is a **critical bug**. The UI state must always reflect the actual API outcome.

**Enforced by:** Contract tests that cross-reference captured API responses with UI state

---

## Navigation Invariants

### 13. Redirect After Create

A successful create operation SHOULD redirect to either:
- The edit page for the newly created record, OR
- The list page for the module

The specific behavior is module-dependent but must be consistent within each module.

**Enforced by:** CRUD create specs

### 14. Table Search Parameters

Search and filter inputs MUST send the correct query parameters matching backend expectations. A search input that sends `?search=foo` when the backend expects `?keyword=foo` will silently return unfiltered results.

**Enforced by:** Smoke tests and CRUD list specs
