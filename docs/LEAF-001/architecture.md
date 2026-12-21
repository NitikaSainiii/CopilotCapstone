# LEAF-001 Architecture (Implementation Draft)

Status: draft; not approved as a workflow gate.

## Components

- `src/index.ts`: entry point and process/file-system composition root.
- `src/server.ts`: native HTTP boundary and HTML/JSON rendering.
- `src/store.ts`: inventory and order domain orchestration.
- `src/persistence.ts`: atomic JSON state boundary.
- `src/receipt.ts`: Markdown receipt rendering and escaping.
- `src/validation.ts`: external input validation and cents formatting.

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

All stock-changing operations enter a serialized mutation queue. Persistence writes a UUID-named temporary file before rename. Missing or corrupt JSON loads an empty state.
