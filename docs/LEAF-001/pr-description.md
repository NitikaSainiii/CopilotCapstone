# Draft Pull Request Description

Status: draft only. Do not push or open a PR until the human approves the workflow artifacts, reviews the remaining limitation, and the complete branch diff is available for file-by-file accounting.

## Summary

This change hardens the Leaf & Pot plant inventory and ordering application against failed persistence and oversized HTTP requests while expanding tests for rendered receipts and missing optional fields. It also updates dependency versions, verification guidance, Jira token setup documentation, and SDLC evidence for the current Jira story.

## Changes Made

- **Application:** `src/store.ts` clones state before serialized mutations and commits it only after persistence succeeds; `src/server.ts` caps request bodies at 1 MiB and returns HTTP 413 when exceeded.
- **Tests:** unit and integration suites cover failed persistence, unsafe totals, oversized bodies, receipt content, rendered `Not Found`, ratings, and additional parser/lifecycle edge cases.
- **Dependencies and CI:** updated `package.json` and `package-lock.json`; added `npm audit` to `.github/workflows/nodejs.yml`.
- **Copilot workflow:** fixed `.github/hooks/scripts/format-edited-ts.mjs`; aligned `.github/skills/verify-leaf-pot/SKILL.md`, `.github/prompts/7-verify.prompt.md`, `.github/prompts/8-pull-request.prompt.md`, and `.github/agents/pr-author.agent.md` with the current project paths and commands.
- **Project guidance:** updated `README.md` and `CHANGELOG.md` for `.env`-based Jira MCP configuration and the remediation.
- **SDLC evidence:** updated `docs/LEAF-001/requirements.md`, `test-cases.md`, `impl-plan.md`, and `verification.md`; added draft `design-review.md` and `code-review.md`.

This is not yet a complete inventory of all changes in the eventual pull request. The current workspace contains pre-existing untracked/modified project work, and the branch diff must be generated and reconciled before submission.

## Test Evidence

Local checks run on 2026-12-21:

- `npm run lint`: passed.
- `npm run prettier:check`: passed.
- `npm run check-types`: passed.
- `npm test`: 25 tests passed across 9 unit test files.
- `npm run test:integration`: 3 tests passed.
- `npm run test:coverage:all`: 28 tests passed; statements 96.38%, branches 90.41%, functions 92.98%, lines 96.42%.
- `npm run build`: passed.
- `npm audit`: zero vulnerabilities.
- CI link: not available; no CI run or PR exists yet.

See `docs/LEAF-001/verification.md` for the detailed evidence.

## Known Limitations

- State JSON and receipt Markdown are separate writes. A failure between receipt creation and state persistence may leave an orphan receipt; a recovery/compensation design and test remain open.
- Requirements, architecture, test design, and the retrospective review artifacts remain drafts pending human approval.
- This document does not account for every existing repository change; regenerate the complete file list from the approved branch diff before opening a PR.
- Workflow approval metadata has not been changed.

## Reviewer Checklist

- [ ] Confirm the Jira story and draft requirements are the approved scope.
- [ ] Review the open receipt/state failure consistency limitation and approve a recovery strategy.
- [ ] Verify every requirement maps to implementation and passing tests.
- [ ] Confirm secrets remain outside tracked files and logs.
- [ ] Confirm `npm audit` is clean and CI includes the audit step.
- [ ] Review the complete branch diff and ensure every added/modified file is listed above before PR submission.
- [ ] Confirm all local verification commands pass and review any CI results.
- [ ] Approve the workflow stage before merge preparation.
