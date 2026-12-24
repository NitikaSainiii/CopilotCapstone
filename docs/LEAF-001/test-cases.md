# LEAF-001 Test Cases

Status: approved by user on 2026-12-22.

| Test ID | Area                                                           | Requirement       | Evidence                                                                      |
| ------- | -------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------- |
| UT-1    | Plant input validation and safe integer bounds                 | FR-1, NFR-1       | `__tests__/unit/validation.test.ts`                                           |
| UT-2    | Duplicate names, search, and ratings                           | FR-2, FR-3, FR-6  | `__tests__/unit/store.test.ts`                                                |
| UT-3    | Concurrent order serialization and insufficient stock          | FR-4, NFR-4       | `__tests__/unit/store.test.ts`                                                |
| UT-4    | Failed persistence does not commit order state                 | FR-4, NFR-4       | `__tests__/unit/store.test.ts`                                                |
| UT-5    | Unsafe totals from persisted data do not change stock          | FR-4, NFR-1       | `__tests__/unit/store.test.ts`                                                |
| UT-6    | Receipt escaping, totals, and missing item fallback            | FR-5, FR-8, NFR-3 | `__tests__/unit/store.test.ts`                                                |
| UT-7    | Missing, malformed, and invalid persisted state                | FR-7              | `__tests__/unit/persistence.test.ts`                                          |
| IT-1    | HTTP inventory, search, rating, order, stock, and receipt flow | FR-1–FR-6         | `__tests__/integration/shop.test.ts`                                          |
| IT-2    | Corrupt-state recovery and rendered `Not Found`                | FR-7, FR-8        | `__tests__/integration/shop.test.ts`                                          |
| IT-3    | Duplicate and oversell rejection                               | FR-2, FR-4        | `__tests__/integration/shop.test.ts`                                          |
| IT-4    | Receipt content quality and placeholder/escape checks          | FR-5, NFR-3       | `__tests__/integration/shop.test.ts`                                          |
| IT-5    | Request body size rejection, HTML escaping, and form parsing   | NFR-3             | `__tests__/unit/server-extra.test.ts`, `__tests__/unit/coverage-gaps.test.ts` |

## Coverage gate

The verification gate requires at least 90% statements, branches, functions, and lines. Unit tests cover domain and persistence behavior; integration tests cover HTTP, HTML, JSON, and receipt content.

## Approval state

Approved by explicit human review. Test design permits development to begin one approved wave at a time.
