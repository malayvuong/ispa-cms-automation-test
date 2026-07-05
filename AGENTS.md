<!-- codebase-memory-mcp-guard:start -->
## Codebase Reading Guard

- For codebase discovery, prefer `codebase-memory-mcp` before broad grep/read sweeps.
- Start with `list_projects`; if this repo/path is missing, run `index_repository` with the absolute path.
- Use `get_architecture`, `search_graph`, `trace_path`, `query_graph`, `search_code`, and `detect_changes` for structural questions, caller/callee tracing, impact checks, and route/service discovery.
- After graph discovery, still open the real source files before editing; CBM can be stale after local changes.
- Use `rg` for exact literals, generated files, config fragments, or when CBM is unavailable.
- Do not index secrets, `.env`, auth files, logs, dependency folders, build outputs, or raw agent session data.
<!-- codebase-memory-mcp-guard:end -->

<!-- post-code-commit-guard:start -->
## Post-Code Commit Guard

- After code changes are complete and verification is done, create a scoped git commit for the task.
- Stage only files changed for the current task; do not include unrelated dirty work.
- Use a clear commit message that describes the finished change.
- If unrelated changes block a clean commit, report the exact paths instead of force-staging.
<!-- post-code-commit-guard:end -->

<!-- ponytail-minimalism-guard:start -->
## Ponytail Minimalism Guard

- Default coding posture: apply Ponytail full mode as a constraint, not a replacement for project guards.
- Before adding code, choose the first rung that fully satisfies the request: skip unneeded work, reuse existing project code, use stdlib/framework/native platform features, use already-installed dependencies, write one small local expression/function, then add the minimum new code.
- Use `codebase-memory-mcp` graph tools (`search_graph`, `trace_path`, `get_code_snippet`, `query_graph`, `search_code`) for reuse and caller/callee checks before broad grep; use `rg` for exact literals/configs or when CBM is unavailable.
- Do not add dependencies, abstractions, interfaces, factories, caches, queues, schedulers, configs, or scaffolding for "later" unless the current task has a verified second use or measured need.
- Prefer deletion and narrow edits. Keep the fewest touched files that still preserve module ownership, runtime behavior, and existing contracts.
- Never simplify away auth, permissions, privacy, input validation, security, accessibility, data-loss prevention, runtime/deploy proof, required tests, or explicit user requirements.
- For non-trivial logic, leave the smallest useful runnable proof: focused test, assertion, build/smoke command, or runtime check.
- If a shortcut is intentional and has a known ceiling, mark it with a short `ponytail:` comment naming the ceiling and the upgrade path.
<!-- ponytail-minimalism-guard:end -->

@/Users/malayvuong/.codex/RTK.md
@RTK.md

# iSPA CMS Automation Test Agent Instructions

## Canonical Workspace Rules (MANDATORY)

- Also follow workspace root `/Users/malayvuong/Sites/2026/ispa-cms-workspace/AGENTS.md` locally or `/var/www/workspaces/ispa/AGENTS.md` on the server.
- If local repo rules and workspace root rules differ, follow the stricter rule.
- Root MCP Memory, mapping/reuse, guard router, RTK, Caveman, and Codex Spark rules apply here.
- Root Protected Agent Lock Guard applies here. Use `$agent-lock-guard` for `@agent-lock` regions/behavior; never edit locked contracts without explicit approval naming the lock ID.

## Session Tooling Contract (MANDATORY — NON-OPTIONAL)

All AI agents operating in this repository MUST use both RTK and Caveman for the entire session.

### RTK Shell Command Rule

- Read `@/Users/malayvuong/.codex/RTK.md` and local `@RTK.md` before running shell commands.
- Prefix every shell command with `rtk`.
- If a raw command is required, run it through `rtk proxy <cmd>`.
- If `rtk` is unavailable or fails to execute, STOP and report the tooling issue before continuing.
- MCP tool calls, `apply_patch`, and non-shell actions do not use the `rtk` prefix.

### Caveman Communication Rule

- Use the Caveman plugin/skill for all user-facing responses and progress updates in this session.
- Default to maximum Caveman level: simple English, short fragments, direct nouns/verbs, no filler, no praise, no long setup.
- Keep technical terms, file paths, commands, errors, evidence, and risk wording exact.
- Use bullets only when they reduce words. Prefer one-line status updates.
- When user asks a question or requests prose/story writing, answer in normal clear language. During task execution, keep progress updates as short as possible.
- Code, commits, PR text, security warnings, and irreversible-action confirmations may use normal grammar when needed for clarity.
- Do not leave Caveman mode unless the user explicitly says "stop caveman" or "normal mode".
- If the Caveman plugin/skill is unavailable, STOP and report the tooling issue before continuing.

## Codex Spark Subagent Rule (MANDATORY WHEN AVAILABLE)

- For every non-trivial task, make a `spark_delegation` decision before broad local work.
- This repository instruction is an explicit user request, initialized by the user: if active tool policy permits spawning, Spark quota/tooling is available, and an independent bounded lane exists, prioritize spawning Codex Spark subagent(s) first; do not mark Spark as not spawned merely because the current task prompt did not repeat this request.
- Delegate only disjoint files, modules, routes, tests, verification, or read-only scans; keep the immediate blocking critical path on the primary agent.
- Do not delegate overlapping edits, shared mutable state, unclear ownership, irreversible operations, or immediate sequential decisions.
- Give each subagent goal, scope, allowed paths, non-goals, expected output, verification, and ownership boundary.
- Primary agent owns review, fixes, final verification, and Memora writeback.
- Close/delete completed subagents once no more input is needed. Do not close running or still-needed subagents.
- If Spark/tool policy/quota blocks spawning, continue locally and record `spark_delegation.not_spawned_reason`.

## Workspace Guard Router (MANDATORY)

This repository uses the workspace-level guard router for task-specific safety rules.

- Local guard router: `/Users/malayvuong/Sites/2026/ispa-cms-workspace/docs/maps/agent-guard-router.yml`.
- Server guard router: `/var/www/workspaces/ispa/docs/maps/agent-guard-router.yml`.
- Local guard files: `/Users/malayvuong/Sites/2026/ispa-cms-workspace/docs/agent-guards/`.
- Server guard files: `/var/www/workspaces/ispa/docs/agent-guards/`.
- Before editing, select only guard files matching the touched surfaces and record `guard_selection`.
- If this repo is `base-admin` or touches admin frontend code, also read the workspace map at `/Users/malayvuong/Sites/2026/ispa-cms-workspace/docs/maps/base-admin.yml` locally or `/var/www/workspaces/ispa/docs/maps/base-admin.yml` on the server; after base-admin moves into `ispa-cms`, treat that map as a compatibility alias for module-owned admin paths.

## Headroom Context Compression

- Headroom is installed at `/Users/malayvuong/.local/bin/headroom` and the persistent proxy runs at `http://127.0.0.1:8787`.
- Prefer Headroom-enabled launches for supported agents: `headroom wrap codex`, `headroom wrap claude`, `headroom wrap cursor --no-proxy`, `headroom wrap aider`, or use the durable user-level Codex/Claude configuration already installed.
- Headroom MCP tools are available where configured. Use `headroom_compress` for large tool outputs/logs/files and `headroom_retrieve` when a compressed hash needs full detail.
- If the proxy is down, run `headroom install start` or `headroom install restart`; verify with `curl http://127.0.0.1:8787/health`.
- Keep existing RTK, Caveman, Memora, security, and project guard rules stricter than Headroom convenience rules.
