# Leaf & Pot

Leaf & Pot is a dependency-free Node.js plant-shop inventory and ordering application.

## Run

Requirements: Node.js 20+

```sh
npm ci
npm run build
node build/index.js
```

Open http://127.0.0.1:3000. Set LEAF_POT_DATA_FILE to choose a runtime state file; runtime JSON and receipts are excluded from Git.

## Verification

`sh
npm run lint
npm run prettier:check
npm run check-types
npm test
npm run test:integration
npm run test:coverage:all
npm run build
npm audit
`

## API

- POST /api/items
- GET /api/items?q=
- POST /api/orders
- POST /api/items/:id/ratings
- GET /api/orders/:id/receipt

## Development rules

- Shared guidance is in AGENTS.md and .github/instructions/leaf-pot.instructions.md.
- Plant prices use integer cents.
- JSON persistence is atomic and corrupt or missing state starts empty.
- Plant names are unique case-insensitively.
- Orders serialize to prevent overselling.
- Missing optional display values use Not Found.
- Workflow approvals live in the human review process; `workflow/workflow-state.json` is advisory status only.

## Workflow and integration layout

- `docs/LEAF-001/` contains the Jira requirements, architecture, review and verification artifacts.
- `workflow/workflow-state.json` contains advisory stage/status metadata only. Human chat approval is authoritative.
- The EPAM Jira MCP server is configured in `.vscode/mcp.json`; VS Code loads its credentials from the ignored workspace `.env` file.

## Jira MCP integration

The repository includes a read-only EPAM Jira MCP server at `mcp/jira-server.mjs`.

VS Code configuration: `.vscode/mcp.json`

When Copilot starts the `epam-jira` MCP server, VS Code reads `JIRA_ACCESS_TOKEN` from the root `.env` through `envFile`. The `.env` file is Git-ignored. Put the token value there locally; never commit or paste it into shared configuration.

Available tool:

- `jira_get_issue(issueKey)` — reads one Jira issue using `GET /rest/api/2/issue/{issueKey}`

For a manual launch, provide `JIRA_ACCESS_TOKEN` through the process environment before running `npm run mcp:jira`; do not put the token in a command argument or shell history.

For EPAM basic authentication, configure `JIRA_AUTH_MODE=basic` and `JIRA_USERNAME` in the local environment.

## Git MCP integration

The read-only Git MCP server is `mcp/git-server.mjs` and is scoped to this workspace's Git repository. It requires Node.js 20+ and Git on `PATH`.

Available tools:

- `git_status` — reads working-tree status
- `git_diff` — reads unstaged, staged, or all tracked changes
- `git_log` — reads recent commit summaries
- `git_branches` — lists local branches

It does not expose staging, commit, reset, checkout, or merge operations. Diff output may contain sensitive local changes, so review it before sharing.

## Playwright MCP integration

VS Code starts Microsoft's Playwright MCP from `.vscode/mcp.json` using a pinned package version. It runs headless with isolated browser state; the first use may download the Playwright browser. No project dependency or saved browser profile is added.

Use the browser only with local or user-authorized sites. Do not enter credentials or other secrets, and request approval before performing actions with external or irreversible effects. Playwright MCP is for browser workflows; it does not replace the unit and integration test suites.
