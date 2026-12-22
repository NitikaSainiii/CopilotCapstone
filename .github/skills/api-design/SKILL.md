---
name: api-design
description: "Use when defining or reviewing Leaf & Pot HTTP routes, request/response schemas, validation rules, status codes, errors, persistence effects, and API traceability."
---

# API Design

## Purpose

Specify a precise HTTP contract that implements approved business requirements and fits the existing native Node.js server.

## When to Use

Use for the API Design Specialist after requirements and architecture are approved or when a contract change is explicitly requested.

## Inputs

- Approved `docs/LEAF-001/requirements.md` and `docs/LEAF-001/architecture.md`.
- Existing routes, request validation, domain types, error handling, and persistence behavior.

## Execution Steps

1. Confirm the requirements and architecture that govern the contract.
2. Inventory existing routes and preserve compatible behavior unless a change is approved.
3. Define each method and path, purpose, input schema, required/optional fields, constraints, and examples.
4. Define success status, response schema, error statuses and safe error body for each failure case.
5. Specify validation order and whether each operation changes inventory, order state, or receipt files.
6. Document escaping, missing/empty display values, idempotency or concurrency considerations where relevant.
7. Map every endpoint and error case to FR/NFR IDs and tests.
8. Write `docs/LEAF-001/api-design.md`, summarize unresolved choices, and stop for human review.

## Guidelines

- Validate external input before persistence or state mutation.
- Keep money as integer cents and quantities as bounded integers.
- Use explicit status codes consistently; do not expose stack traces, secrets, or raw internal errors.
- State the no-side-effect guarantee for rejected requests.
- Do not alter source code or workflow approvals while defining the contract.

## Expected Output

An API design artifact with endpoint table, request/response examples, validation rules, status/error mapping, persistence/receipt effects, security notes, and requirement-to-test traceability.

## Endpoint Example

| Method and path | Success | Validation failures | Side effects |
| --- | --- | --- | --- |
| `POST /api/orders` | `201` with order and receipt reference | `400`, `404`, or `409` | Decrement stock and create receipt only on success |