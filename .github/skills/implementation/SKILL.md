---
name: implementation
description: "Use when implementing one approved task from the Leaf & Pot plan, including focused regression tests, safe file changes, and verification."
---

# Implementation

## Purpose

Implement approved work in small, testable increments while protecting existing user changes and project invariants.

## When to Use

Use for the Implementer after the implementation plan and current task/wave are approved.

## Inputs

- Approved `docs/LEAF-001/impl-plan.md` and its task acceptance criteria.
- Requirements, architecture, design review, and API design as applicable.
- Current worktree, source, tests, and `AGENTS.md` instructions.

## Execution Steps

1. Identify the next task whose dependencies are complete; stop if none is unblocked or the task is not approved.
2. Inspect the authorized files and current changes; preserve work not created by this task.
3. Restate acceptance criteria and make the smallest change limited to the task's file list.
4. Add or update tests with the implementation; cover success, failure, and relevant boundaries.
5. Run the narrowest relevant check immediately, repair local defects, then run `verify-leaf-pot`.
6. Review the diff for scope, accidental secrets, and unrelated changes.
7. Report files, tests/results, plan deviations, and blockers; stop for explicit approval before the next wave.

## Guidelines

- Do not add dependencies or alter public APIs outside approved scope.
- Keep process, HTTP, filesystem, and time I/O at explicit boundaries; inject dependencies where the architecture requires it.
- Validate input before writes, use integer cents, serialize stock-changing operations, and use atomic JSON persistence.
- Escape HTML/Markdown output and display missing optional values as `Not Found`.
- Never read `.env*`, print secrets, weaken tests, add `.only`/`.skip`, or commit without approval.
- Do not change files outside the task list without stopping to ask.

## Expected Output

The approved task implementation and regression tests, with actual verification results and a concise handoff report. One approved wave at a time.

## Test Traceability Example

| Acceptance criterion | Test |
| --- | --- |
| Invalid quantity leaves stock unchanged | Unit test for validation and store state |