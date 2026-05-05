@/Users/malayvuong/.codex/RTK.md
@RTK.md

# iSPA CMS Automation Test Agent Instructions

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
- Keep communication terse while preserving exact technical meaning.
- Do not leave Caveman mode unless the user explicitly says to stop using Caveman or switch back to normal mode.
- If the Caveman plugin/skill is unavailable, STOP and report the tooling issue before continuing.
