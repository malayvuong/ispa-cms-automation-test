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
