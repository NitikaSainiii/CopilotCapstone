# LEAF-001 API Design (Implementation Draft)

Status: draft; not approved as a workflow gate.

| Route                     | Method | Success              | Errors                                                    |
| ------------------------- | ------ | -------------------- | --------------------------------------------------------- |
| `/api/items`              | POST   | 201 with plant       | 400 validation, 409 duplicate                             |
| `/api/items?q=`           | GET    | 200 with plant array | 200 with empty array                                      |
| `/api/orders`             | POST   | 201 with order       | 400 validation, 404 missing plant, 409 insufficient stock |
| `/api/items/:id/ratings`  | POST   | 200 with plant       | 400 invalid rating, 404 missing plant                     |
| `/api/orders/:id/receipt` | GET    | 200 Markdown         | 404 missing order                                         |

## Plant input

`name` 1–80 characters, `category` 1–40 characters, `priceCents` safe integer 0–1,000,000,000, `stock` safe integer 0–1,000,000, optional `description` 0–500 characters.

## Order input

`itemId` string and `quantity` safe integer 1–1,000,000. JSON and URL-encoded form bodies are accepted by the item HTML boundary.
