# LEAF-001 Implementation Plan

Status: implementation code is present; workflow stages remain pending because no human approvals are recorded. This plan is retrospective until the requirements, architecture and test design are approved.

## Dependency-ordered waves

1. Domain types, errors and validation; prerequisite: approved requirements and architecture.
2. Atomic JSON persistence boundary; depends on wave 1.
3. Plant service, duplicate handling and ratings; depends on waves 1–2.
4. Serialized orders, safe totals and stock updates; depends on waves 1–3.
5. Markdown receipt generation and escaping; depends on waves 1 and 4.
6. Native HTTP server, input limits and HTML pages; depends on waves 1–5.
7. Entry point, integration tests, content-quality checks and verification; depends on waves 1–6.

## Gate status

- All implementation waves are blocked for formal workflow progression until their named prerequisite artifacts receive human approval.
- The code and tests currently exist, but their presence does not record approval or prove a stage was completed through the approved workflow.
- No workflow stage or approval metadata has been advanced by this plan update.

## Definition of Done

- Exact package scripts work.
- Unit and integration tests pass.
- Receipt, stock, corrupt-state and escaping cases are covered.
- Full verification outputs are recorded.
- Approval metadata remains unchanged unless explicitly approved by the user.
