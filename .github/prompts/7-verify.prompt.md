---
agent: implementer
description: 'SDLC Step 7 â€“ Run the full verification suite and the output content-quality check; record verification.md'
---

Run the `verify-leaf-pot` skill in full, including the complete dependency audit. Do not change files unless I ask you to fix a failure. Then:

1. Run each command in `.github/workflows/nodejs.yml` in order and report its result.
2. Confirm the integration receipt assertions in `__tests__/integration/shop.test.ts` passed. They validate the generated Markdown content; there is no separate generated documentation directory.

Record every command, its result, the current Jira source issue, a requirement-by-requirement verification matrix, coverage figures, and any limitations in `docs/LEAF-001/verification.md`. Do not mark anything as passed unless you ran it. Leave workflow approvals unchanged.
