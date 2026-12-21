---
applyTo: 'src/**,__tests__/**,docs/LEAF-001/**'
---

# Leaf & Pot implementation rules

These rules apply on top of `AGENTS.md`.

- Keep app modules behind explicit process and file-system boundaries.
- Validate all external input before persistence or state changes.
- Use integer cents for money and fixed, safe arithmetic.
- Serialize stock-changing operations so concurrent order attempts cannot oversell.
- Reject case-insensitive duplicate plant names.
- Return `Not Found` for missing optional display fields and `No plants found` for empty searches.
- Escape HTML and Markdown content before rendering.
- Never commit runtime JSON data or generated receipts.
- Use unit tests for domain logic and integration tests for persistence, HTTP and receipt behavior.
- Use deterministic time and sequence values in tests.
- Update a requirement-to-test mapping as implementation progresses.
- Do not advance an SDLC stage or implementation wave based only on `workflow/workflow-state.json`; human approval is required.
