# Module Matrix

Every admin page mapped with route, type, API endpoint, available actions, and test priority.

Priority levels:
- **P0** — Critical path, tested first (Sprint 1-2)
- **P1** — Important modules, tested second (Sprint 3-4)
- **P2** — Secondary modules, tested later (Sprint 5+)

Identifier column indicates whether the entity uses `uuid`, `id`, or `code` for routing and API operations.

---

## P0 — Critical (Sprint 1-2)

| Page | Route | Type | API Endpoint | Identifier | Volatility | Business Criticality | CI Strategy |
|------|-------|------|-------------|------------|------------|---------------------|-------------|
| Login | `/iPanel/auth/sign-in` | auth | `POST /auth/sign-in` | — | LOW | HIGH | PR smoke, nightly CRUD |
| Dashboard | `/iPanel/` | dashboard | `GET /dashboard/server` | — | LOW | LOW | PR smoke only |
| Post List | `/iPanel/post/manage` | list | `GET /post` | uuid | HIGH | HIGH | PR smoke, nightly CRUD |
| Post Create | `/iPanel/post/create` | create | `POST /post` | uuid | HIGH | HIGH | PR smoke, nightly CRUD |
| Post Edit | `/iPanel/post/update/:uuid` | edit | `PUT /post/{uuid}` | uuid | HIGH | HIGH | PR smoke, nightly CRUD |
| Category List | `/iPanel/category/manage` | list | `GET /category` | id | LOW | MEDIUM | PR smoke only |
| User List | `/iPanel/user/manage` | list | `GET /user` | uuid | MEDIUM | HIGH | PR smoke, nightly CRUD |
| User Create | `/iPanel/user/create` | create | `POST /user` | uuid | MEDIUM | HIGH | PR smoke, nightly CRUD |
| User Edit | `/iPanel/user/update/:uuid` | edit | `PUT /user/{uuid}` | uuid | MEDIUM | HIGH | PR smoke, nightly CRUD |
| Settings Hub | `/iPanel/setting` | settings | `GET /setting` | key | LOW | MEDIUM | Nightly only |
| Media | `/iPanel/media` | media | `GET /upload`, `GET /storage` | id | MEDIUM | LOW | Nightly only |
| Education Subjects | `/iPanel/education/subjects` | list | `GET /education/subjects` | uuid | MEDIUM | HIGH | Nightly CRUD |
| Education Semesters | `/iPanel/education/semesters` | list | `GET /education/semesters` | id | LOW | MEDIUM | Nightly only |
| Education Instructors | `/iPanel/education/instructors` | list | `GET /education/instructors` | uuid | LOW | MEDIUM | Nightly only |

## P1 — Important (Sprint 3-4)

| Page | Route | Type | API Endpoint | Identifier | Volatility | Business Criticality | CI Strategy |
|------|-------|------|-------------|------------|------------|---------------------|-------------|
| Product List | `/iPanel/product/manage` | list | `GET /product` | uuid | MEDIUM | HIGH | Nightly CRUD |
| Product Create | `/iPanel/product/create` | create | `POST /product` | uuid | MEDIUM | HIGH | Nightly CRUD |
| Brand List | `/iPanel/product/brand` | list | `GET /brand` | id | LOW | LOW | Nightly only |
| Order List | `/iPanel/order/manage` | list | `GET /order` | code | HIGH | HIGH | Nightly CRUD |
| Order Detail | `/iPanel/order/detail/:code` | detail | `GET /order/{code}` | code | HIGH | HIGH | Nightly CRUD |
| Contact List | `/iPanel/contact/manage` | list | `GET /contact` | id | LOW | MEDIUM | Nightly only |
| Email Inbox | `/iPanel/email/inbox` | list | `GET /email` | id | LOW | LOW | Nightly only |
| RE Project List | `/iPanel/real-estate/manage` | list | `GET /real-estate/project` | uuid | MEDIUM | MEDIUM | Nightly bulk |
| RE Property List | `/iPanel/real-estate/property` | list | `GET /real-estate/property` | uuid | MEDIUM | MEDIUM | Nightly bulk |
| CMS Domains | `/iPanel/cms-management/domains` | list | `GET /cms-management/domains` | uuid | MEDIUM | HIGH | Nightly CRUD |
| CMS Customers | `/iPanel/cms-management/customers` | list | `GET /cms-management/customers` | uuid | LOW | MEDIUM | Nightly only |
| Education Period Classes | `/iPanel/education/period-classes` | list | `GET /education/period-classes` | uuid | LOW | HIGH | Pre-release only |
| Education Assessments | `/iPanel/education/assessments` | list | `GET /education/assessments` | uuid | LOW | HIGH | Pre-release only |

## P2 — Secondary (Sprint 5+)

| Page | Route | Type | Identifier | Notes |
|------|-------|------|------------|-------|
| Place | `/iPanel/place` | list | id | Location management |
| Gallery | `/iPanel/gallery` | list | id | Photo galleries |
| Banner | `/iPanel/banner` | list | id | Banner management |
| Language | `/iPanel/language` | list | code | i18n configuration |
| Enumerate | `/iPanel/enumerate` | list | id | Enum/dropdown values |
| Role | `/iPanel/role` | list | id | RBAC roles |
| Permission | `/iPanel/permission` | list | id | RBAC permissions |
| Tag | `/iPanel/tag` | list | id | Tagging system |
| Menu | `/iPanel/menu` | list | id | Navigation menus |
| Widget | `/iPanel/widget` | list | id | Page widgets |
| Workflow | `/iPanel/workflow` | list | id | Approval workflows |
| Game Admin | `/iPanel/game-admin/*` | mixed | uuid | Game management modules |
| GuuXe Crawler | `/iPanel/guuxe-crawler/*` | mixed | id | Web crawler config |
| Agentic | `/iPanel/agentic/*` | mixed | uuid | AI agent management |
| Feng Shui | `/iPanel/feng-shui/*` | mixed | id | Feng shui features |
| Calendar | `/iPanel/calendar` | list | id | Calendar events |
| Student | `/iPanel/education/students` | list | uuid | Student management |
| Translate | `/iPanel/translate` | list | id | Translation management |
| Warehouse/Storage | `/iPanel/warehouse/*` | mixed | id | Inventory management |
| Province | `/iPanel/province` | list | code | Geographic data |
| Content Types | `/iPanel/content-type` | list | id | Dynamic content types |
| Comments | `/iPanel/comment` | list | id | Comment moderation |
| Report | `/iPanel/report` | dashboard | — | Analytics/reporting |

---

## Governance Rules (Derived from Risk Scoring)

| Volatility | Business Criticality | CI Strategy |
|------------|---------------------|-------------|
| HIGH | HIGH | PR smoke + nightly CRUD + contract |
| MEDIUM | HIGH | PR smoke + nightly CRUD |
| LOW | HIGH | Nightly only (stable but important) |
| Any | LOW | Nightly smoke only |
| — | — | **Pre-release gate:** ALL P0 + P1 regardless of volatility |

**Decision logic:**
- **HIGH volatility** modules change frequently and are most likely to regress on any PR.
- **HIGH criticality** modules cause immediate user-facing or revenue impact when broken.
- **Pre-release** runs the full P0 + P1 suite as a release gate, regardless of individual risk scores.

---

## Coverage Tracking

| Priority | Total Pages | Smoke Tests | CRUD Tests | Contract Tests |
|----------|-------------|-------------|------------|----------------|
| P0 | 14 | 0/14 | 0/14 | 0/14 |
| P1 | 13 | 0/13 | 0/13 | 0/13 |
| P2 | 22+ | 0/22 | — | — |

*Updated as tests are written.*
