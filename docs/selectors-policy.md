# Selectors Policy

How to locate elements in iSPA CMS admin UI tests. Stability and maintainability are the primary concerns.

---

## Selector Priority (most stable first)

| Priority | Strategy | Example | Stability |
|----------|----------|---------|-----------|
| 1 | `data-testid` | `page.getByTestId('post-table')` | Highest — decoupled from UI |
| 2 | ARIA role | `page.getByRole('button', { name: 'Save' })` | High — semantic, Playwright-native |
| 3 | Accessible text | `page.getByText('Create Post')`, `page.getByLabel('Title')` | High — user-facing |
| 4 | Ant Design class | `page.locator('.ant-table-row')` | Medium — stable within major version |
| 5 | CSS structure | `page.locator('div > span > input')` | Low — breaks on restructure |

Always prefer the highest-priority strategy available. Fall to the next level only when the higher one is not feasible.

---

## Current State of `data-testid`

`base-admin` has **very sparse** `data-testid` usage (only in leaderboard filters as of March 2026). Most selectors will rely on **Ant Design component classes + text content** (priorities 3-4).

As `data-testid` attributes are added to `base-admin`, tests should be updated to prefer them.

---

## `data-testid` Naming Convention

When `base-admin` adds `data-testid` attributes, use this naming pattern:

| Element | Pattern | Example |
|---------|---------|---------|
| Table | `{module}-table` | `post-table` |
| Table row | `{module}-row-{identifier}` | `post-row-550e8400...` |
| Create button | `{module}-create-btn` | `post-create-btn` |
| Edit button | `{module}-edit-btn` | `post-edit-btn` |
| Delete button | `{module}-delete-btn` | `post-delete-btn` |
| Search input | `{module}-search` | `post-search` |
| Form | `{module}-form` | `post-form` |
| Submit button | `{module}-submit-btn` | `post-submit-btn` |

---

## Selector Patterns for Ant Design Vue

### Table rows

```typescript
// All data rows (excludes header)
page.locator('.ant-table-tbody .ant-table-row')

// Specific row by text content
page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: 'My Post Title' })
```

### Form fields

```typescript
// By label text (preferred)
page.getByLabel('Title')

// By form item wrapper + label text (when label isn't directly associated)
page.locator('.ant-form-item').filter({ hasText: 'Title' }).locator('input')

// Select/dropdown
page.locator('.ant-form-item').filter({ hasText: 'Category' }).locator('.ant-select')
```

### Buttons

```typescript
// By role + name (preferred)
page.getByRole('button', { name: 'Save' })

// By Ant Design type
page.locator('.ant-btn-primary').filter({ hasText: 'Submit' })
```

### Modals

```typescript
// Confirm modal
page.locator('.ant-modal-confirm')

// Modal OK button
page.locator('.ant-modal-confirm .ant-btn-primary')

// Modal by title
page.locator('.ant-modal').filter({ hasText: 'Delete Confirmation' })
```

### Notifications/Toasts

```typescript
// Success notification
page.locator('.ant-notification-notice-success')
// or
page.locator('.ant-message-success')

// Error notification
page.locator('.ant-notification-notice-error')
```

### Sidebar navigation

```typescript
// Menu item by text
page.locator('.ant-menu-item').filter({ hasText: 'Posts' })

// Submenu
page.locator('.ant-menu-submenu-title').filter({ hasText: 'Content' })
```

---

## Anti-Patterns

```typescript
// AVOID: Deep CSS path — breaks on any restructure
page.locator('div.content > div.wrapper > div:nth-child(2) > span.title > input')

// AVOID: Auto-generated class names — change on every build
page.locator('.css-1a2b3c4')

// AVOID: Index-based selection without filter — brittle
page.locator('.ant-table-row').nth(0)

// PREFER: Filter by content instead
page.locator('.ant-table-row').filter({ hasText: 'Expected Content' })
```

---

## Screen Object Guidelines

Screen objects in `screens/` should encapsulate selector logic so that tests never contain raw selectors. If a selector breaks, only the screen object needs updating.

```typescript
// Good: selector encapsulated in screen object
const table = new TableScreen(page);
await table.getRow('My Post Title').click();

// Bad: raw selector in test spec
await page.locator('.ant-table-tbody .ant-table-row').filter({ hasText: 'My Post Title' }).click();
```
