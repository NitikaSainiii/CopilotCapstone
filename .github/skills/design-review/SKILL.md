---
name: design-review
description: "Use when critically reviewing a proposed Leaf & Pot architecture or API design for requirement coverage, security, integrity, edge cases, simplicity, and testability."
---

# Design Review

## Purpose

Find design defects and make explicit, traceable decisions before implementation begins.

## When to Use

Use for the Design Reviewer after requirements and architecture drafts exist and before implementation planning.

## Inputs

- Approved `docs/LEAF-001/requirements.md`.
- Proposed `docs/LEAF-001/architecture.md` and, when available, `docs/LEAF-001/api-design.md`.
- Current repository constraints and test/toolchain configuration.

## Execution Steps

1. Check every FR/NFR for coverage, contradictions, testability, and an identified component.
2. Review security, validation, escaping, secret handling, and external boundaries.
3. Review error handling, failure atomicity, persistence integrity, and concurrent stock-changing operations.
4. Challenge empty, malformed, missing, repeated, and cross-platform cases.
5. Assess simplicity, dependency fit, and whether core behavior can be tested deterministically.
6. Record every review lens, including explicit “no issue” evidence where appropriate.
7. For each finding, assign ID, severity, affected section, proposed decision, and whether the decision needs the user's input.
8. Write `docs/LEAF-001/design-review.md`; apply agreed architecture changes with `DR-n` references, then stop for user agreement.

## Guidelines

- Review the design against approved requirements, not personal preferences.
- Distinguish findings from decisions; do not silently resolve a genuine product choice.
- Do not write production code or advance workflow metadata as approval.
- Use `High`, `Medium`, `Low`, or `Info` severity consistently.

## Expected Output

A verdict (`Approve`, `Approve with changes`, or `Rework`), a findings table, agreed `DR-n` decisions, accepted/deferred risks with reasons, and a linked architecture change log when changes are applied.

## Finding Example

| ID | Lens | Severity | Finding | Proposed decision | Section |
| --- | --- | --- | --- | --- | --- |
| DR-1 | Data integrity | Medium | Rejected orders could decrement stock before receipt creation succeeds. | Make the write atomic or define rollback behavior. | Order flow |