---
name: implementation-planning
description: "Use when converting approved Leaf & Pot requirements and reviewed architecture into small, dependency-ordered implementation tasks and reviewable waves."
---

# Implementation Planning

## Purpose

Create an implementable, test-inclusive task plan that preserves requirement and design-decision traceability.

## When to Use

Use for the Implementation Planner after architecture and design-review decisions are approved.

## Inputs

- `docs/LEAF-001/requirements.md`.
- Approved `docs/LEAF-001/architecture.md` and `docs/LEAF-001/design-review.md` (`DR-n` decisions).
- Current source/test/config layout and project scripts.

## Execution Steps

1. Confirm all required approvals and read current repository state.
2. Derive tasks from components, build/CI changes, and testing strategy.
3. Give every task an ID, title, exact file list, FR/NFR and DR references, dependencies, size, and testable acceptance criteria.
4. Include tests within each implementation task; do not defer all tests to a final wave.
5. Topologically order tasks and group independent work into waves.
6. State blocked tasks and their blockers; flag design deviations with a reason.
7. Check that the task set covers every requirement and reviewed decision.
8. Write `docs/LEAF-001/impl-plan.md`, summarize risks, and stop for approval.

## Guidelines

- Keep tasks small enough to implement and review in one sitting.
- List only files a task is authorized to change; make dependencies explicit.
- Do not treat `workflow/workflow-state.json` as approval.
- Do not implement tasks or modify source code while planning.

## Expected Output

`impl-plan.md` with summary/Definition of Done, Mermaid dependency graph, waves, task table and details, blocked items, deviations, and schedule risks.

## Task Example

| ID | Task | Files | Requirements/decisions | Depends on | Size | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| T-1 | Validate plant input | `src/validation.ts`, unit test | FR-1, DR-2 | None | S | Invalid input is rejected with no store mutation |