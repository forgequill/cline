# Cumulative Worklab fork regression inventory

This is a protected compatibility contract for the **4.0.13-patched-vN** VSIX running on **VS Code 1.98.2** in Worklab (air-gapped, Remote SSH/devcontainers, AWS Bedrock GovCloud). All releases are cumulative. This list is a living minimum, not an exhaustive replacement for diffs and tests.

## Release audit (2026-12-21)

- v14 baseline: `dc1fad541739ccc8af7a6b5da41443bc76ac653b` (PR #28).
- v39: `34ec7c7f84366e110f037de7be82bf9d3d62fab4` (PR #57).
- v44: `b9358a287c82f1cee5980d5342d5a6bd7c4c0870` (PR #62).
- v45: `30b1bd2127a124089b1154586cf976350ca9d1b5` (PR #63).
- GitHub compare v14 → v45: 99 commits ahead, zero behind, 152 changed paths, no removed or renamed paths. v39 → v44: 17 commits ahead, zero behind, 32 changed paths, no removals. The cache timer, task header, TTL logic and corresponding tests are identical at v39/v44/v45. This is source/ancestry evidence, not proof of every feature's running behavior.
- The timer issue is a pre-existing provider coverage gap: `getCacheTtl()` hid non-Claude Bedrock models even with reported cache hits. v46 adds estimated display for Bedrock GPT-5.x (GPT-5.6+ ~30 minutes, earlier ~5 minutes), separate from explicit cache support. Actual cache hits remain required; no inference/keep-warm changes. Bedrock Converse does not report expiration; verify in Worklab.
- The existing targeted build workflow did not explicitly include cache TTL, keep-alive, and several other earlier feature tests. v46 adds them to the cumulative suite.

## Feature contract

| Area | Prior PR(s) | Required behavior / regression evidence |
| --- | --- | --- |
| Base and airgap | #17, #18, #28 | VS Code 1.98.2; no upstream SDK wholesale replacement; offline mode suppresses remote startup activity; local MCP remains usable; no Marketplace publish. Nemotron native streaming assembles JSON; repetition guard prevents runaway closing tags. |
| Prompt cache preferences and adaptive thinking | #1, #2, #6, #7 | Shared and Plan/Act cache settings isolated, legacy fallback and API/ARN behavior preserved. |
| Checkpoint reliability and API key isolation | #20, #21, #24 | Bounded nested repository recovery; Plan/Act OpenAI-compatible keys separate, mask except last four characters; test checkpoints and provider handlers. |
| Bedrock models / pricing | #29, #31–35, #43, #52, #53 | Sonnet/Haiku 5.5 GovCloud prices and routing; Haiku base 200K and 1M variant; custom ARN base-model matching; GPT-5.6 Luna/Terra and GPT-5.4 272K/900K base/:1m, 128K output, reasoning and region pricing; native streaming tool calls. |
| Optional MCP and multiple skills | #19, #36, #44, #49 | Opt-in per-tool allow/deny (deny wins), no undeclared-tool exposure, multiple skills and persisted restoration, rules survive task lifecycle. |
| UI and logging | #12, #13, #23, #38–42, #47, #48 | Log severity and no empty focus-chain noise; timestamps and response completion, sticky latest prompt, persistent copy controls, journal ID only by copy button when enabled, cross-platform teardown. |
| Stable backports | #37, #45 | Symlinked rules, safe Plan/Act mode changes, terminal reveal, context compaction. |
| Multi-select questions | #50, #58 | 2–10 checkbox options, validated selections, ordered answers, keyboard and accessible UI; both native and legacy prompt variants. |
| Relay skill | #51 | ID-tagged handoff and replies; retain skill and selftest. |
| Cache timer | #54–57 | Header shows cache countdown after observed usage; Claude TTL/1h option, keep-warm off by default, capped pings, costs, colors and flash thresholds, model-switch behavior, ARN base resolution; v46 adds estimated Bedrock GPT timer. |
| Bifrost Skills | #59 | Catalog browsing, installation, global path, executable attachments, managed ownership, offline default and errors without leaked secrets. |
| Cache accounting | #60 | Bedrock Converse input/cache accounting and model support gating; checkpoints advance through tool loops on supported models. |
| MCP structured results | #61, #62 | Structured MCP content preserved through compaction; redact binary payloads without erasing ordinary nested data. |
| Skill root / trust | #62 | Skill-relative paths with explicit escaped root, one-line descriptions; Restricted Mode does not load workspace hooks/rules/skills/MCP. |
| Tool naming | #63 | Preserve legacy extension tool names; track SDK mapping separately. |

## Every patch PR

1. Establish latest main SHA and latest successfully built VSIX version, including exact workflow/artifact and SHA256. Start from latest main, merge/rebase if it advances, never resurrect a stale worktree or replace whole legacy fork files with upstream SDK files.
2. Compare base/candidate history and file changes (including deletions and renames). Cross-check this inventory and historical PRs for every touched subsystem. Add a matching row and regression test for each new feature. Intentional retirement requires explicit owner approval and an inventory update; do not silently drop tests or relax expectations just to pass.
3. Verify behavior across actual provider/model/Plan/Act paths, including ARN-derived base model and API usage where applicable. A unit test that only mounts an isolated UI component does not prove Worklab behavior.
4. Bump suffix once, in workflow, apps/vscode/package.json and both root version entries in apps/vscode/package-lock.json. CI verifies ancestry, version continuity, lock consistency, cumulative targeted unit tests, webview tests, Chromium and VS Code 1.98.2 integration, package manifest and SHA256. Keep all existing gates and expand coverage when needed.
5. Document agent and LLM, diff rationale, affected prior feature checks, exact base/head, CI run and artifact, and any gaps. If CI fails, do not merge or distribute; fix the actual issue, not the gate.
6. Worklab staging smoke test before rollout: install exact VSIX/checksum, confirm version and settings migration, offline startup, Bedrock base and custom ARN mapping, context limits/reasoning/cost, cache hits/countdown transitions and 1h/keep-warm where supported, MCP tool visibility, multi-select, Bifrost ZIP install, skill root/trust, chat UX and compaction. Keep the previous verified VSIX for rollback.

Historical PRs: https://github.com/forgequill/cline/pulls?q=is%3Apr+is%3Amerged

TTL reference: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html (API availability differs; estimates are not expiry guarantees).
