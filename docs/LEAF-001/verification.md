# LEAF-001 Verification Evidence

Status: local verification passed on 2026-12-21. This evidence does not approve any workflow stage. Jira source: [EPMCDMETST-82106](https://jiraeu.epam.com/browse/EPMCDMETST-82106); a read-only live Jira lookup succeeded during this session.

## Verification gate

| Step | Command                     | Result                                         |
| ---- | --------------------------- | ---------------------------------------------- |
| 1    | `npm run lint`              | Pass; no lint output/errors                    |
| 2    | `npm run prettier:check`    | Pass; all matched files use Prettier style     |
| 3    | `npm run check-types`       | Pass; exit 0                                   |
| 4    | `npm test`                  | Pass; 25 tests across 9 unit test files        |
| 5    | `npm run test:integration`  | Pass; 3 tests in 1 integration test file       |
| 6    | `npm run test:coverage:all` | Pass; 28 tests across 10 files; thresholds met |
| 7    | `npm run build`             | Pass; exit 0                                   |
| 8    | `npm audit`                 | Pass; 0 vulnerabilities                        |

## Coverage

| Metric     |           Result | Threshold |
| ---------- | ---------------: | --------: |
| Statements | 96.38% (240/249) |       90% |
| Branches   | 90.41% (151/167) |       90% |
| Functions  |   92.98% (53/57) |       90% |
| Lines      | 96.42% (216/224) |       90% |

## Regression and content-quality evidence

- Failed receipt writing and failed state persistence leave in-memory stock unchanged and do not expose an order.
- Unsafe totals from persisted plant data are rejected without committing stock changes.
- Requests larger than 1 MiB are rejected with HTTP 413.
- Integration tests inspect generated receipt Markdown for heading, item, quantity, unit price, total, timestamp, escaped content, and absence of invalid placeholders.
- Integration tests inspect rendered inventory HTML for the `Not Found` optional-description display.
- Corrupt state, duplicate names, concurrent orders, overselling, ratings, receipt regeneration, and search behavior have test coverage.

## Dependency safety

- `npm audit`: zero vulnerabilities across runtime and development dependencies.

## Remaining limitations

- State JSON and receipt Markdown are separate files. The regression test confirms a failed state save leaves an orphan receipt even though inventory and order state remain unchanged; cross-file compensation/recovery remains a design item.
- Requirements, architecture, test design, and the retrospective design review remain drafts pending human approval.
- No CI run or pull request exists yet; only local checks are reported here.
- The full PR file-by-file inventory must be generated from the eventual approved branch diff.

## Secret handling

- `.vscode/mcp.json` loads `JIRA_ACCESS_TOKEN` from the workspace `.env` using `envFile`.
- `.env` is ignored by Git. No token value is included in this artifact.
