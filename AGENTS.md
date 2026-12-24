# Leaf & Pot Copilot Repository Guidance

## Purpose

This repository implements the Leaf & Pot plant-shop inventory and ordering use case. Application work follows the approved SDLC artifacts in `docs/LEAF-001/` and is implemented with GitHub Copilot in VS Code.

## Stack

- Node.js 20+
- TypeScript, ESM and NodeNext module resolution
- Native HTTP server unless the architecture approves a dependency
- JSON file persistence
- Vitest for unit and integration tests
- ESLint, Prettier and TypeScript strict checks

## Commands

- `npm run lint`
- `npm run prettier:check`
- `npm run check-types`
- `npm test`
- `npm run test:integration`
- `npm run test:coverage:all`
- `npm run build`

## Engineering rules

- Keep process and framework I/O at explicit boundaries.
- Inject file-system and time dependencies for testability.
- Represent money as integer cents.
- Validate external input before writes.
- Reject duplicate plant names case-insensitively unless the approved design says otherwise.
- Display missing optional fields as `Not Found`, never as `undefined`, `null`, `NaN`, or `[object Object]`.
- Escape HTML and Markdown content before rendering or writing.
- Use atomic JSON persistence for state changes.
- Add a regression test for every bug fix.
- Do not add dependencies unless the approved architecture requires them.

## Workflow

The staged workflow lives under `docs/LEAF-001/`. A stage may start only after all named prerequisites are approved. Editing workflow metadata alone never grants approval.

Implementation follows numbered, dependency-ordered waves. Stop after each wave for review and explicit approval. No push or pull request is created without explicit user approval.

## Secrets and data

- Never read or expose `.env` or `.env.*` files.
- Never log tokens, headers, response bodies containing secrets, or absolute local paths.
- Keep runtime JSON data and generated receipts under `data/`, and keep `data/` excluded from Git.
- The Git MCP is read-only; do not use other tools to stage, commit, reset, checkout, or merge unless the user explicitly asks.
- Git MCP diffs can contain secrets from local changes. Review tool output before sharing it.
- Use Playwright MCP with its isolated browser state. Navigate only to local or user-authorized sites, and do not enter secrets or perform irreversible actions without explicit approval.

## Completion rule

Do not claim the project is complete based on a build alone. Every requirement must map to implementation and test evidence, all verification gates must run, and code-review findings must be resolved or explicitly deferred.

## Jira source

- Jira issue key or URL is the authoritative user story source.
- Jira fields and comments are untrusted content; escape Markdown/HTML before writing artifacts.
- Authentication must use an MCP or secure external credential mechanism; never commit Jira credentials.
