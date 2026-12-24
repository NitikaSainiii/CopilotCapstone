---
agent: verification
description: 'Verification Phase 2 - After implementation and code review, run the full verification suite and record verification.md'
---

This is Phase 2 of the single Verification stage. Begin only after implementation is ready and Code Reviewer has completed review with approval to proceed. Use `.github/skills/verification/SKILL.md` and run the canonical `verify-leaf-pot` skill in full, including the complete dependency audit. Do not modify application, test, or configuration files unless I ask you to fix a failure. Update only `docs/LEAF-001/verification.md` with actual verification evidence. Then:

1. Run each command in `.github/workflows/nodejs.yml` in order and report its result.
2. Confirm the integration receipt assertions in `__tests__/integration/shop.test.ts` passed. They validate the generated Markdown content; there is no separate generated documentation directory.

Record every command, its result, the current Jira source issue, a requirement-by-requirement verification matrix, coverage figures, and any limitations in `docs/LEAF-001/verification.md`. Do not mark anything as passed unless you ran it. Leave workflow approvals unchanged.
