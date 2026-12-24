# LEAF-001 Architecture Design Review

Status: approved by user on 2026-12-22.

## Source and scope

- Jira source: [EPMCDMETST-82106](https://jiraeu.epam.com/browse/EPMCDMETST-82106)
- Reviewed: `architecture.md`, `api-design.md`, and the current implementation structure.
- The requirements, architecture, and API-design artifacts are approved gates.

## Findings and disposition

| Area                 | Finding                                                                                                                                                   | Disposition                                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Input handling       | Request bodies were buffered without a size bound.                                                                                                        | Addressed with a 1 MiB maximum and HTTP 413 response; covered by `server-extra.test.ts`.                                         |
| Order consistency    | A failed persistence write could leave the shared in-memory state mutated.                                                                                | Addressed by applying queued mutations to a cloned state and publishing it only after save succeeds; covered by `store.test.ts`. |
| Money safety         | Persisted values can be malformed even when external input is validated.                                                                                  | Unsafe order totals are rejected before state commit; covered by `store.test.ts`.                                                |
| Receipt quality      | The integration suite did not fully assert the final Markdown output and rendered missing-field behavior.                                                 | Addressed with assertions against receipt Markdown and inventory HTML in `shop.test.ts`.                                         |
| Cross-file atomicity | State JSON and receipt Markdown are separate files. A process or disk failure between receipt creation and state persistence can leave an orphan receipt. | Residual risk; requires a recovery/compensation design before treating receipt and state writes as one atomic transaction.       |
| Verification         | Full dependency audit and coverage gates were not passing in the previous evidence.                                                                       | Development tools were upgraded; current verification evidence must be recorded after the complete gate runs.                    |

## Decision

The existing native HTTP, JSON persistence, store, validation, and receipt component boundaries remain appropriate for the stated story. No application runtime dependency was added. The changes above improve failure handling and input safety. Cross-file atomicity remains a residual risk requiring explicit recovery or compensation design.

## Approval state

Approved by explicit human review. This approval permits implementation planning to proceed; it does not approve implementation waves or later workflow gates.
