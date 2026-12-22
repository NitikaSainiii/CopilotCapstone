# LEAF-001 Requirements

Status: approved by user on 2026-12-22.

## Source

- Jira: [EPMCDMETST-82106](https://jiraeu.epam.com/browse/EPMCDMETST-82106)
- Title: Implement Plant and Customer Order Management with Inventory Tracking and Receipt Generation
- Jira issue status: Open
- The Jira story is authoritative. Clarifications and approval decisions are recorded below.

## Clarifications log

- CL-1: The application does not require customer or operator accounts. User answer: No accounts.
- CL-2: Plant names must be unique case-insensitively. User answer: Case-insensitive unique.
- CL-3: Successful order IDs are assigned sequentially. User answer: Sequential IDs.
- CL-4: Search is partial and case-insensitive across plant name and category. User answer: Partial case-insensitive.
- CL-5: Missing optional values display as `Not Found`. User answer: `Not Found`.

## Overview

Leaf & Pot provides a shop operator with inventory maintenance, plant search, safe order processing, Markdown receipt generation and customer ratings. External HTTP, persistence and time boundaries remain explicit and testable.

## Functional requirements

- FR-1: Operators add plants with name, category, integer-cent price, stock and optional description.
- FR-2: Plant names are unique case-insensitively.
- FR-3: Search is partial and case-insensitive across name and category; empty results show `No plants found`.
- FR-4: Orders require a known plant and quantity of at least 1, reject insufficient stock and reduce stock atomically.
- FR-5: Orders receive sequential IDs and generate Markdown receipts.
- FR-6: Ratings accept whole numbers from 1 through 5 and display an average or `No ratings yet`.
- FR-7: Missing or corrupt JSON state starts empty without crashing.
- FR-8: Missing optional values display `Not Found`.

## Non-functional requirements

- NFR-1: Money is represented in safe integer cents.
- NFR-2: File and process I/O are injected at boundaries.
- NFR-3: HTML and Markdown output escapes untrusted content.
- NFR-4: Concurrent stock mutations are serialized.
- NFR-5: Verification covers unit and integration behavior with at least 90% line and branch coverage.

## Out of scope

- Accounts and authentication
- External databases
- Production deployment

## Assumptions and open questions

- Runtime state and generated receipts remain excluded from Git version control.
- No open clarification questions remain for the confirmed decisions above.

## Traceability

| Requirement | Implementation                       | Test evidence                                                                                                                    |
| ----------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| FR-1        | `src/store.ts`, `src/server.ts`      | `validation.test.ts` plant input validation; `shop.test.ts` create plant flow                                                    |
| FR-2        | `src/store.ts`                       | `store.test.ts` case-insensitive duplicate rejection; `shop.test.ts` duplicate response                                          |
| FR-3        | `src/store.ts`, `src/server.ts`      | `store.test.ts` case-insensitive search; `coverage-gaps.test.ts` search and empty results                                        |
| FR-4        | `src/store.ts`                       | `store.test.ts` serialized orders, insufficient stock, failed persistence and unsafe totals; `shop.test.ts` order and stock flow |
| FR-5        | `src/store.ts`, `src/receipt.ts`     | `shop.test.ts` generated receipt content; `store.test.ts` Markdown escaping and arithmetic                                       |
| FR-6        | `src/store.ts`, `src/server.ts`      | `store.test.ts` ratings; `coverage-gaps.test.ts` rendered average; `shop.test.ts` rating flow                                    |
| FR-7        | `src/persistence.ts`                 | `persistence.test.ts` missing, malformed, invalid-shape, and valid states; `shop.test.ts` corrupt-state recovery                 |
| FR-8        | `src/server.ts`, `src/receipt.ts`    | `shop.test.ts` rendered `Not Found`; `store.test.ts` missing receipt item name                                                   |
| NFR-1       | `src/validation.ts`, `src/store.ts`  | `validation.test.ts` safe integer bounds; `store.test.ts` unsafe persisted totals rejected                                       |
| NFR-2       | `src/index.ts`, `src/persistence.ts` | `index.test.ts` startup with injected runtime data path; persistence/store tests use filesystem adapters                         |
| NFR-3       | `src/server.ts`, `src/receipt.ts`    | `coverage-gaps.test.ts` escaped HTML; `shop.test.ts` escaped Markdown receipt content                                            |
| NFR-4       | `src/store.ts`                       | `store.test.ts` concurrent orders and failed-persistence state isolation                                                         |
| NFR-5       | `vitest.config.ts`                   | `npm run test:coverage:all`; current gate is at least 90% lines and branches (and configured statements/functions)               |
