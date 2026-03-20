---
name: education-no-legacy-public-api
description: Do NOT test Education legacy API or public API — contract locked with SMS
type: feedback
---

Do NOT write or run automation tests for Education module legacy APIs or public APIs.

**Why:** These APIs have a locked contract with SMS (student management system). Any test interaction could interfere with the contract, and the APIs should not be modified.

**How to apply:** Only test Education V2 Admin APIs (`/api/v2/admin/education/*`). Skip any endpoints under `/api/v1/`, `/api/v3/`, or public-facing education routes. This applies to all test tiers: smoke, CRUD, validation, contract, and bulk.
