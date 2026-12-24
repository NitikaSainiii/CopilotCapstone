---
name: test-generation
description: "Use when designing Leaf & Pot unit and integration test scenarios, edge cases, coverage boundaries, and FR/NFR-to-test traceability."
---

# Test Generation

## Purpose

Turn approved requirements and design decisions into specific, deterministic test cases before implementation.

## When to Use

Use during Phase 1 of the Verification Specialist's single workflow stage, before implementation, when creating or updating `docs/LEAF-001/test-cases.md` and its requirement mapping. Phase 2 execution and result reporting use the distinct `verification` skill under the same specialist.

## Inputs

- `docs/LEAF-001/requirements.md`, including FR/NFR IDs and acceptance criteria.
- `docs/LEAF-001/architecture.md`, `api-design.md`, and agreed `DR-n` decisions.
- Existing test layout, scripts, and verification thresholds.

## Execution Steps

1. Map each FR/NFR and design decision to at least one observable test.
2. Select unit tests for pure validation/domain behavior and integration tests for HTTP, persistence, concurrency, and receipts.
3. For each behavior, cover a representative success path, invalid input, boundary values, missing data, and failure side effects where relevant.
4. State setup, action, expected result, expected status/error, and expected persistent state.
5. Keep tests deterministic with fake time/sequence values, isolated temporary directories, and fake external I/O.
6. Identify gaps not covered by automated tests and distinguish them from passed evidence.
7. Write or update `docs/LEAF-001/test-cases.md` and the traceability mapping; do not claim tests ran unless executed.

## Guidelines

- Use Vitest; unit tests live in `__tests__/unit/`, integration tests in `__tests__/integration/`.
- Do not use real network calls; clean up temporary filesystem state.
- Include regression tests for bug fixes; do not commit `.only` or `.skip` or weaken assertions.
- Prefer behavior assertions over snapshots and implementation-detail assertions.
- A test design is not execution evidence; actual results belong in `verification.md`.

## Expected Output

Test cases with IDs, linked requirements/decisions, test level, setup, action, expected result, and traceability gaps or manual checks.

## Scenario Example

```text
TC-ORDER-04 | FR-6 | Integration
Given a plant has 2 units in stock
When an order requests 3 units
Then the API rejects the order and stock remains 2
And no receipt is created
```