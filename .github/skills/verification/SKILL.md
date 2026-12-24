---
name: verification
description: "Use when running the Leaf & Pot verification gate, checking requirement evidence and coverage, or recording actual results in verification.md."
---

# Verification

## Purpose

Run the established project verification gate and produce accurate, traceable evidence without duplicating or weakening the canonical command list.

## When to Use

Use for Phase 2 of the Verification Specialist's single workflow stage, after implementation and completed code review, when executing scenarios and recording verification evidence. Use `test-generation` during Phase 1 before implementation to prepare scenarios.

## Inputs

- Current source, tests, and repository state after code review.
- `docs/LEAF-001/requirements.md`, `docs/LEAF-001/impl-plan.md`, `docs/LEAF-001/test-cases.md`, and existing verification records.
- The canonical `.github/skills/verify-leaf-pot/SKILL.md` gate.

## Execution Steps

1. Confirm implementation is ready and code review is complete; confirm approved scenarios exist in `test-cases.md`.
2. Execute each scenario wherever automatable, distinguishing executed evidence from manual or blocked cases.
3. Read the canonical `verify-leaf-pot` skill and run its commands in the listed order.
4. Collect every result even when a command fails; do not mark a command passed unless it ran successfully.
5. Confirm the integration receipt content check ran and review the required receipt assertions.
6. Record actual test counts, coverage percentages, build/audit results, failures, and likely causes.
7. Map each FR/NFR to executed tests and evidence; mark missing evidence as a gap, not a pass.
8. Write `docs/LEAF-001/verification.md` and report blockers and remaining limitations.

## Guidelines

- The canonical verification skill owns the commands and pass criteria; do not create a second checklist that drifts.
- Never weaken tests, edit tests solely to pass, fabricate logs, or claim completion based on build alone.
- Report failures with command, relevant output excerpt, and likely cause.
- Keep workflow approvals unchanged; verification does not grant stage or wave approval.
- Do not claim all requirements are complete unless each maps to implementation and test evidence and review findings are resolved or deferred.

## Expected Output

`verification.md` with command-by-command results, coverage, receipt quality evidence, FR/NFR-to-test evidence, limitations, and unresolved blockers.

## Report Example

| Check | Result | Evidence |
| --- | --- | --- |
| Unit tests | Pass | `npm test`: 28 tests passed |
| FR-4 receipt escaping | Gap | Integration assertion not present; do not mark verified |