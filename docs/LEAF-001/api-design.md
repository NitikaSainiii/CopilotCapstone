# LEAF-001 API Design

Status: approved by user on 2026-12-22.

## Routes

| Route                     | Method | Success              | Errors                                                    |
| ------------------------- | ------ | -------------------- | --------------------------------------------------------- |
| `/api/items`              | POST   | 201 with plant       | 400 validation, 409 duplicate                             |
| `/api/items?q=`           | GET    | 200 with plant array | 200 with empty array                                      |
| `/api/orders`             | POST   | 201 with order       | 400 validation, 404 missing plant, 409 insufficient stock |
| `/api/items/:id/ratings`  | POST   | 200 with plant       | 400 invalid rating, 404 missing plant                     |
| `/api/orders/:id/receipt` | GET    | 200 Markdown receipt | 404 missing order                                         |

## Plant input

`name` 1–80 characters; `category` 1–40 characters; `priceCents` safe integer 0–1,000,000,000; `stock` safe integer 0–1,000,000; optional `description` 0–500 characters.

Reject names duplicated case-insensitively. Missing optional display values return `Not Found`.

## Order input

`itemId` string and `quantity` safe integer 1–1,000,000. JSON and URL-encoded form bodies are accepted by the item HTML boundary.

## Rating input

The rating must be a whole integer from 1 through 5. Unknown plant IDs return 404.

## Validation and status behavior

- Return 400 for malformed JSON, invalid types, out-of-range values and invalid required fields.
- Return 404 for unknown plants or orders.
- Return 409 for duplicate names or insufficient stock.
- Return 413 for request bodies larger than 1 MiB.
- Never expose `undefined`, `null`, `NaN`, or `[object Object]` in optional display fields.
- Escape HTML and Markdown content from user-controlled values.

## Persistence

Writes use the approved atomic JSON persistence boundary. Runtime state belongs under `data/leaf-pot.json`; missing or corrupt state is treated as empty. Stock mutations are serialized before validation and persistence.

## Receipt behavior

Every successful order generates Markdown under `data/receipts/`, uses a sequential order ID, includes item, quantity, unit price, total, and timestamp, and escapes Markdown-significant content.

## Approval state

Approved by explicit human review. API design permits design review to proceed; it does not approve implementation or later workflow gates.
