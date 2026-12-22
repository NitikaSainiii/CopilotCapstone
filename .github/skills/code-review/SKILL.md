---
name: code-review
description: "Use when reviewing Leaf & Pot changes for correctness, requirement traceability, security, error handling, test quality, and maintainability."
---

# Code Review

## Purpose

Identify actionable implementation defects and risks before approval; provide evidence and a concrete failure scenario for every finding.

## When to Use

Use for the Code Reviewer after implementation and before verification.

## Inputs

- Current diff and every changed file.
- `docs/LEAF-001/requirements.md`, architecture, design-review decisions, and relevant API design.
- Existing unit/integration tests and any available `docs/LEAF-001/verification.md` evidence.

## Execution Steps

1. Establish review scope from the branch diff; read changed files in full.
2. Trace each requirement to implementation and tests.
3. Review correctness, security, validation, secret handling, error paths, data integrity, and missing/empty fields.
4. Check concurrency and persistence guarantees, output escaping, cross-platform behavior, and regression coverage.
5. Assess clarity, maintainability, and test quality. Review available verification evidence, but do not execute the full verification gate or a separate dependency audit.
6. Record each finding with ID, area, severity, file and line, failure scenario, and suggested fix. Include missing test coverage and unresolved verification concerns.
7. Record a verdict and checklist evidence in `docs/LEAF-001/code-review.md`; wait for review approval before handing off to Verification. Do not edit production code.

## Guidelines

- Prioritize correctness, security, data loss, and behavioral regressions over style preferences.
- Do not claim a check passed unless it ran; do not invent output.
- Separate findings from questions and accepted risks.
- Dependency audit is performed by the canonical verification gate, not as a separate Code Reviewer command.
- Treat diffs as potentially sensitive; never expose tokens or secret-bearing output.
- Preserve the requirement-to-test mapping and identify untested requirements.

## Expected Output

A verdict (`Approve`, `Approve with fixes`, or `Request changes`), checklist with evidence, actionable findings, requirement traceability, and a request for user direction on fixes.

## Finding Example

| ID | Area | Severity | Location | Failure scenario | Suggested fix |
| --- | --- | --- | --- | --- | --- |
| CR-1 | Correctness | High | `src/store.ts` | Two simultaneous orders both consume the last unit. | Serialize stock-changing operations and add a concurrency test. |