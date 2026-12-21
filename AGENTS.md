# Deployment constraint

This fork builds the Cline **4.0.13** patch line for an air-gapped deployment on
**VS Code 1.98.2**. Do not merge newer upstream releases onto `main`, raise the
extension's VS Code engine requirement, or change the compatibility test target
without explicit approval. Backport individual fixes instead.

Use `.github/workflows/build-v4.0.13-patched.yml` to produce the deployment
VSIX. Keep its patch version, the extension manifest, and package lock in sync.
Bump the `-vN` suffix in every PR that merges to `main` (each merge triggers a
build, and consumers detect updates by version change).
Run compatibility tests on VS Code 1.98.2, not the moving `stable` release.

The previous 4.1.16 main is preserved at
`archive/main-4.1.16-2026-09-05` (commit
`d6549ca718a0fa8fc2722ee0565669b7ea9128a9`). Retain this archive.

JetBrains sources must remain available; its fork CI is disabled, not deleted.
Also follow `.clinerules/general.md` and `.clinerules/network.md`.

## Cumulative fork releases (mandatory)

Every numbered patched VSIX is cumulative. Follow `docs/agent-instructions/fork-regression-inventory.md` before opening or merging any PR. Branch from the latest `main`; rebase or merge updated `main` before CI, and never reconstruct an older patch or replace whole fork files with upstream copies. Compare the candidate with the last published commit, review every affected fork feature and preserve its tests. A missing feature, disabled regression test, lost provider/model behavior or version mismatch blocks the release. Explicit owner approval is required for intentional feature retirement. Record agent/model, prior and new commit/version, affected feature checks, CI results and any live-validation gaps in the PR.
