# LEAF-001 Implementation Plan

Status: approved by user on 2026-12-22.

## Dependency-ordered waves

1. Domain types, errors and validation; prerequisite: approved requirements and architecture.
2. Atomic JSON persistence boundary; depends on wave 1.
3. Plant service, duplicate handling and ratings; depends on waves 1–2.
4. Serialized orders, safe totals and stock updates; depends on waves 1–3.
5. Markdown receipt generation and escaping; depends on waves 1 and 4.
6. Native HTTP server, input limits and HTML pages; depends on waves 1–5.
7. Entry point, integration tests, content-quality checks and verification; depends on waves 1–6.

## Acceptance criteria

- Wave 1 must establish integer-cent, validated domain types and error behavior.
- Wave 2 must provide missing/corrupt-state recovery and atomic JSON persistence.
- Wave 3 must support unique case-insensitive plant names and ratings.
- Wave 4 must serialize stock mutations and prevent overselling and unsafe totals.
- Wave 5 must generate escaped Markdown receipts under `data/receipts/`.
- Wave 6 must expose the approved routes and HTML boundaries with size limits.
- Wave 7 must integrate entry-point composition and run the complete verification gate.

## Gate status

- Test design must receive separate explicit approval before implementation waves may start.
- The code and tests currently exist, but their presence does not replace implementation, test-design, code-review, or verification gates.
- Residual cross-file receipt/state atomicity remains a design-review issue requiring recovery or compensation before it can be considered resolved.

## Definition of Done

- Exact package scripts work.
- Unit and integration tests pass.
- Receipt, stock, corrupt-state and escaping cases are covered.
- Full verification outputs are recorded.
- Each implementation wave stops for explicit approval before the next wave begins.
