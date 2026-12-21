---
name: verify-leaf-pot
description: 'Runs the full Leaf & Pot verification gate (lint, format, types, unit and integration tests, build) and summarizes the results. Use after every implementation task and before review or PR.'
---

# Verify Leaf & Pot

Run these commands from the repository root, in order. Do not stop at the first failure; collect every result.

| #   | Command                     | Pass criterion                                          |
| --- | --------------------------- | ------------------------------------------------------- |
| 1   | `npm run lint`              | No errors; list any warnings                            |
| 2   | `npm run prettier:check`    | All matched files use Prettier style                    |
| 3   | `npm run check-types`       | Exit 0                                                  |
| 4   | `npm test`                  | All unit tests pass                                     |
| 5   | `npm run test:integration`  | All integration tests pass                              |
| 6   | `npm run test:coverage:all` | All tests pass and line/branch/function thresholds pass |
| 7   | `npm run build`             | Exit 0; `build/index.js` exists                         |
| 8   | `npm audit`                 | No known vulnerable dependencies                        |

The integration suite in `__tests__/integration/shop.test.ts` is the content-quality check for generated Markdown receipts. Confirm it asserts the receipt heading, order details, prices, timestamp, escaped plant name, and absence of invalid placeholder output.

Report coverage for `src/**` against the 90% line, branch, function, and statement thresholds. Do not claim a content check passed unless its integration test ran.

## Report format

- A table of each step with pass/fail and its key output line (test counts, coverage).
- For each failure: the command, the relevant excerpt of its output, and the likely cause.
- Never mark a step as passed without running it. Never edit tests just to make them pass.
