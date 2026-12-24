# LEAF-001 Architecture

Status: approved by user on 2026-12-22.

## Component responsibilities

- `src/index.ts`: entry point and process/file-system composition root.
- `src/server.ts`: native HTTP boundary and HTML/JSON rendering.
- `src/store.ts`: inventory and order domain orchestration.
- `src/persistence.ts`: atomic JSON state boundary.
- `src/receipt.ts`: Markdown receipt rendering and escaping.
- `src/validation.ts`: external input validation and cents formatting.
- `src/types.ts`: domain types and state contracts.
- `src/errors.ts`: application error definitions.

## Data flow

```mermaid
flowchart LR
  HTTP[HTTP request] --> Server[src/server.ts]
  Server --> Store[src/store.ts]
  Store --> Validation[src/validation.ts]
  Store --> Persistence[src/persistence.ts]
  Store --> Receipt[src/receipt.ts]
  Persistence --> JSON[(data/leaf-pot.json)]
  Receipt --> MD[(data/receipts/<id>.md)]
```

## Order sequence

```mermaid
sequenceDiagram
  participant O as Operator
  participant H as HTTP server
  participant S as Store
  participant P as JSON persistence
  participant R as Receipt renderer

  O->>H: Submit order
  H->>H: Validate external input
  H->>S: Request serialized mutation
  S->>S: Validate plant and stock
  S->>P: Persist updated state
  P-->>S: Persistence result
  S->>R: Render Markdown receipt
  R-->>S: Receipt content
  S-->>H: Success or application error
  H-->>O: JSON response or rendered result
```

## Architecture decisions

- AD-1: Use the native Node.js HTTP server and no framework dependency.
- AD-2: Persist inventory and order state as JSON under `data/` using atomic temporary-file rename.
- AD-3: Inject filesystem, time and process-facing dependencies at boundaries.
- AD-4: Represent money exclusively as integer cents and reject unsafe totals.
- AD-5: Serialize stock-changing operations so concurrent orders cannot oversell.
- AD-6: Reject duplicate plant names case-insensitively.
- AD-7: Render missing optional values as `Not Found` and escape HTML/Markdown output.
- AD-8: Start with empty state when JSON is missing or corrupt; do not crash.
- AD-9: Use Vitest unit and integration suites, ESLint, Prettier and strict TypeScript checks.
- AD-10: Keep runtime state and receipts out of Git.

## Persistence and failure behavior

All stock-changing operations enter a serialized mutation queue. Persistence writes a temporary file before atomic rename. Missing or corrupt JSON loads an empty state. If persistence or receipt writing fails, stock and exposed order state remain unchanged according to the current failure contract.

## Approval state

Approved by explicit human review. This approval permits API design to proceed; it does not approve implementation or later workflow gates.
