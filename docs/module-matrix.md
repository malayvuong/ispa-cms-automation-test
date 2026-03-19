# Module Matrix

Every admin page mapped with route, type, API endpoint, available actions, and test priority.

Priority levels:
- **P0** — Critical path, tested first (Sprint 1-2)
- **P1** — Important modules, tested second (Sprint 3-4)
- **P2** — Secondary modules, tested later (Sprint 5+)

Identifier column indicates whether the entity uses `uuid`, `id`, or `code` for routing and API operations.

---

## P0 — Critical (Sprint 1-2)

| Page | Route | Type | API Endpoint | Identifier | Actions |
|------|-------|------|-------------|------------|---------|
| Login | `/iPanel/auth/sign-in` | auth | `POST /auth/sign-in` | — | login |
| Dashboard | `/iPanel/` | dashboard | `GET /dashboard/server` | — | view |
| Post List | `/iPanel/post/manage` | list | `GET /post` | uuid | search, filter, sort, paginate, edit, delete, bulk |
| Post Create | `/iPanel/post/create` | create | `POST /post` | uuid | fill form, submit, validate |
| Post Edit | `/iPanel/post/update/:uuid` | edit | `PUT /post/{uuid}` | uuid | load, edit, submit |
| Category List | `/iPanel/category/manage` | list | `GET /category` | id | search, tree, create, edit, delete |
| User List | `/iPanel/user/manage` | list | `GET /user` | uuid | search, filter, sort, create, edit, delete |
| User Create | `/iPanel/user/create` | create | `POST /user` | uuid | fill form, validate (UUID-first) |
| User Edit | `/iPanel/user/update/:uuid` | edit | `PUT /user/{uuid}` | uuid | load, edit, submit (UUID-first) |
| Settings Hub | `/iPanel/setting` | settings | `GET /setting` | — | view, navigate |
| Media | `/iPanel/media` | media | `GET /upload`, `GET /storage` | — | browse, upload |
| Education Subjects | `/iPanel/education/subjects` | list | `GET /education/subjects` | uuid | CRUD (UUID-first) |
| Education Semesters | `/iPanel/education/semesters` | list | `GET /education/semesters` | id | CRUD |
| Education Instructors | `/iPanel/education/instructors` | list | `GET /education/instructors` | uuid | CRUD (UUID-first) |

## P1 — Important (Sprint 3-4)

| Page | Route | Type | API Endpoint | Identifier | Actions |
|------|-------|------|-------------|------------|---------|
| Product List | `/iPanel/product/manage` | list | `GET /product` | uuid | CRUD, bulk |
| Product Create | `/iPanel/product/create` | create | `POST /product` | uuid | fill, validate |
| Brand List | `/iPanel/product/brand` | list | `GET /brand` | id | CRUD |
| Order List | `/iPanel/order/manage` | list | `GET /order` | code | view, filter |
| Order Detail | `/iPanel/order/detail/:code` | detail | `GET /order/{code}` | code | view, actions |
| Contact List | `/iPanel/contact/manage` | list | `GET /contact` | id | CRUD, import/export |
| Email Inbox | `/iPanel/email/inbox` | list | `GET /email` | id | read, reply, compose |
| RE Project List | `/iPanel/real-estate/manage` | list | `GET /real-estate/project` | uuid | CRUD, bulk publish/unpublish |
| RE Property List | `/iPanel/real-estate/property` | list | `GET /real-estate/property` | uuid | CRUD, bulk |
| CMS Domains | `/iPanel/cms-management/domains` | list | `GET /cms-management/domains` | uuid | CRUD, bulk (UUID-first) |
| CMS Customers | `/iPanel/cms-management/customers` | list | `GET /cms-management/customers` | uuid | CRUD (UUID-first) |
| Education Period Classes | `/iPanel/education/period-classes` | list | `GET /education/period-classes` | uuid | CRUD (UUID-first) |
| Education Assessments | `/iPanel/education/assessments` | list | `GET /education/assessments` | uuid | CRUD (UUID-first) |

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

## Coverage Tracking

| Priority | Total Pages | Smoke Tests | CRUD Tests | Contract Tests |
|----------|-------------|-------------|------------|----------------|
| P0 | 14 | 0/14 | 0/14 | 0/14 |
| P1 | 13 | 0/13 | 0/13 | 0/13 |
| P2 | 22+ | 0/22 | — | — |

*Updated as tests are written.*
