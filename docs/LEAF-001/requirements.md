# LEAF-001 Requirements (Implementation Draft)

Status: draft; not approved as a workflow gate.

## Source

- Jira: [EPMCDMETST-82106](https://jiraeu.epam.com/browse/EPMCDMETST-82106)
- The Jira story is authoritative. Clarifications and approval decisions must be recorded here before this draft becomes an approved workflow gate.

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
