# Implementation Plan: Agentic SDLC with GitHub Copilot

**Goal:** Recreate the ClaudeCapstone project in this workspace using GitHub Copilot's VS Code workflow.
**Reference:** [NitikaSainiii/ClaudeCapstone](https://github.com/NitikaSainiii/ClaudeCapstone)
**Application:** A small plant-shop inventory and ordering app ("Leaf & Pot", working name).
**Ticket ID:** `LEAF-001`.

This plan is a Copilot-oriented translation of the reference, not a byte-for-byte port of its Claude configuration. Keep the capstone workflow and app scope; use Copilot custom agents, prompt files, instructions, skills and hooks where supported by the installed VS Code/Copilot version.

## 0. Current Workspace and Execution Rules

The workspace currently contains a Copilot starter under `.github/`: seven specialist agents, eight numbered prompts, a doc-sync instruction, a doc-sync verification skill, a hook configuration and two hook scripts. It does not currently contain application source, a package manifest, `AGENTS.md`, the `LEAF-001` story/artifacts, or Git repository metadata. Several existing assets are specifically written for a different `doc-sync` project and must be retargeted before they are used for this capstone.

Rules for carrying out this plan:

- Execute one milestone or implementation wave at a time. Show the changed files and real check output, then wait for the user's explicit approval before advancing.
- Do not write application code during Part A (kit and toolchain setup).
- Do not read, print, or edit `.env` or `.env.*` files. Never expose tokens, request headers, response bodies, or local file paths in user-facing errors.
- Do not assume a Git remote, default branch, Node version or available Copilot feature. Inspect and confirm each before relying on it; never create a branch, commit, push or PR without approval.
- Keep scripts cross-platform and in Node.js `.mjs`; avoid shell-only hooks because this workspace is used on Windows.
- Preserve existing Copilot conventions and user changes. Remove or replace doc-sync-specific behavior only after its intended replacement is ready.
- Report checks only when actually run. Record blocked or unavailable checks as such.

## 1. Capstone Deliverables

| Capstone requirement | Copilot implementation target |
|---|---|
| Agent-driven SDLC with prompts, instructions, skills and hooks | `.github/agents/`, `.github/prompts/`, `.github/instructions/`, `.github/skills/`, `.github/hooks/` |
| Requirements, architecture, design review and implementation plan | `docs/LEAF-001/` artifacts, with explicit human approval between stages |
| Working application and tests | `src/`, `__tests__/`, package/toolchain configuration and CI |
| Code review and verification evidence | `code-review.md`, `verification.md`, traceability to requirement IDs |
| PR and changelog | `pr-description.md`, `CHANGELOG.md`; create PR only after approval |
| Evidence of Copilot adaptation | Submission notes mapping Claude concepts to Copilot equivalents and screenshots of the workflow/gates |

Keep the reference artifact names (`requirements.md`, `architecture.md`, `design-review.md`, `impl-plan.md`) and the 7-area review checklist. Use `docs/LEAF-001/` for the ticket's artifacts rather than the starter's `docs/instruction/` paths.

## 2. Copilot Adaptation Map

| Claude reference concept | This workspace's Copilot equivalent | Adaptation note |
|---|---|---|
| `.claude/agents/*.md` | `.github/agents/*.agent.md` | Keep each role narrow, state its inputs/outputs, and configure handoffs only where supported. |
| Slash commands in `.claude/commands/` | `.github/prompts/*.prompt.md` | Keep numbered prompt entry points; use Copilot prompt input syntax such as `${input:scope}`. |
| `CLAUDE.md`, rules and memory | `AGENTS.md` plus `.github/instructions/*.instructions.md` | Shared project guidance goes in `AGENTS.md`; path-specific rules use `applyTo`. Avoid Claude-only imports. |
| `.claude/skills/*/SKILL.md` | `.github/skills/*/SKILL.md` | Retain reusable verification and artifact playbooks; update scope and commands to this app. |
| Claude `settings.json` permissions and hooks | `.github/hooks/*.json` plus VS Code workspace configuration, where supported | Verify hook event names, input/output schema, and enforcement behavior against the installed Copilot/VS Code version. Do not promise Claude-equivalent permission controls. |
| Main-session orchestrator and `/sdlc` | An explicit Copilot SDLC prompt used from the main chat, with numbered stage prompts | Copilot specialists may not share context or collect user answers. The main conversation remains responsible for clarifying questions, approvals and state transitions. |

If the installed Copilot version cannot provide an equivalent hook or handoff, record the limitation and use a documented manual check or prompt. Human review remains the approval authority; editable workflow state is not itself proof of approval.

## 3. Workflow and Approval Protocol

The workflow has 11 ordered stages. Each specialist produces only its assigned artifact (and explicitly scoped code in the development stage). After each artifact, stop and summarize the result, open decisions and checks; proceed only after the user approves. If changes are requested, revise the same artifact and repeat the gate.

| # | Stage | Output in `docs/LEAF-001/` |
|---:|---|---|
| 1 | Intake | `intake-summary.md` |
| 2 | Requirements | `requirements.md` |
| 3 | Architecture | `architecture.md` |
| 4 | API design | `api-design.md` |
| 5 | Design review | `design-review.md` and documented architecture/API decisions |
| 6 | Implementation planning | `impl-plan.md` |
| 7 | Testing design | `test-cases.md` and approved test skeletons, if useful |
| 8 | Development | `development-report.md` plus approved source and tests |
| 9 | Code review | `code-review.md` |
| 10 | Verification | `verification.md` |
| 11 | PR generation | `pr-description.md` and a `CHANGELOG.md` entry |

Provide a read-only status prompt that reports the current stage, completed approvals and next action from the workflow record. Store status as advisory workflow metadata (for example `workflow/workflow-state.json`); approval requires an explicit user response in the conversation. Do not let an agent advance a gate by editing the state file alone.

## 4. Part A: Adapt the Copilot Kit

Do not create `src/**` application code in these milestones.

### M0. Baseline and compatibility check

Tasks:
- Confirm the current workspace path and inventory; inspect Git initialization, remotes, and default branch if available. Ask the user before creating a repository or branch if absent.
- Record the installed Node.js, npm, VS Code and Copilot capabilities relevant to custom agents, prompt files, skills and hooks.
- Check the current agent, prompt, instruction, skill and hook files for doc-sync assumptions, obsolete paths, conflicting behavior and unsafe permission claims.
- Confirm the intended project identity and whether the reference's plant-shop scope and suggested defaults below are acceptable during the requirements stage.

Acceptance: a short baseline note captures detected tooling, repository state, existing assets to keep/change/replace, and compatibility gaps. No app code or unapproved Git operations.

### M1. Toolchain and CI scaffold

Tasks:
- Add `package.json` with ESM, a supported Node engine (target Node 20+ unless baseline evidence requires a revision), and exact scripts for lint, Prettier, type-checking, build, unit tests, integration tests and coverage.
- Configure strict TypeScript (`ES2022`, `NodeNext`), Vitest, ESLint, Prettier and coverage. Keep runtime dependencies empty unless an approved requirement justifies one.
- Adapt `.github/workflows/nodejs.yml` to install dependencies reproducibly and run lint, formatting check, type check, unit and integration tests, build, and the agreed audit check on supported Node versions.
- Add/verify `.gitignore` entries for `node_modules/`, build output, coverage, runtime `data/` and environment files.

Acceptance: lockfile and package metadata are consistent; CI configuration is valid; empty-project commands pass where applicable (tests may use `--passWithNoTests`). Record real output and any check that cannot yet run.

### M2. Shared guidance and artifact routing

Tasks:
- Add `AGENTS.md` describing project purpose, stack, commands, TypeScript conventions, security, testing, process/I/O boundaries, scope control and approval gates.
- Retarget `.github/instructions/doc-sync.instructions.md` into app-specific instruction(s), using correct `applyTo` globs for `src/`, tests and workflow artifacts. Retain the existing env-file rule and formatting behavior where useful.
- Define artifact routing and app rules: input validation before writes, HTML escaping, integer cents for money, file-system access behind an injectable interface, and `Not Found` for missing optional display fields.
- Add concise repository context/decision notes only if they improve handoffs; keep authoritative decisions in the approved artifacts.

Acceptance: Copilot sees the intended shared and path-specific guidance; there are no doc-sync-only behavioral instructions or conflicting rules.

### M3. Workflow metadata, hooks and guard checks

Tasks:
- Define a single ordered stage/artifact map and initialize `workflow/workflow-state.json` for `LEAF-001`.
- Safely resolve artifact paths under `docs/LEAF-001/`; reject traversal, absolute paths and unknown artifact names.
- Review Copilot hook support and schema for the installed editor. Retarget the env access and TypeScript formatting scripts, then add only supported, testable checks for artifact routing, stage prerequisites, post-edit validation and commit/PR verification.
- Use conservative behavior for malformed hook input and unavailable scripts; document whether each hook blocks or warns. Avoid claiming a hook is a security boundary unless verified.
- Add focused tests for path containment, hook input parsing and any implemented guard decisions.

Acceptance: stage ordering has one source of truth; path traversal is rejected; secrets remain excluded; supported hooks are actually invoked by the workspace and demonstrate their expected allow/block behavior. Any unsupported gate has an explicit manual fallback.

### M4. Copilot specialist agents

Retarget the seven existing specialists and add the missing role coverage, aiming for these 11 specialist roles: intake, requirements, architecture, API design, design review, planning, testing design, development, code review, testing/verification and PR generation. Keep each agent's tool access minimal and outputs constrained to its artifact/task. Existing agents to retarget include `requirements-analyst`, `architect`, `design-reviewer`, `planner`, `implementer`, `code-reviewer` and `pr-author`.

Acceptance: all declared agents load in Copilot; frontmatter and handoffs are valid for the installed version; each role references the correct artifacts and approved prerequisites; no role claims unsupported Claude tools or can unilaterally approve work.

### M5. Skills and prompt entry points

Tasks:
- Retarget the existing verification skill from doc-sync to plant-shop, with commands exactly matching `package.json` and the receipt quality check included in full verification.
- Add reusable playbooks for requirements, architecture, design review, planning, test design, code review and PR generation as needed. Avoid duplicating content that belongs in an agent or shared instruction.
- Retarget the existing eight numbered prompts to `docs/LEAF-001/` and the 11-stage flow. Add `/sdlc`-style orchestration and read-only status prompt files if supported by the prompt-file conventions.
- Preserve user clarification rounds and one explicit approval gate per stage. Do not auto-run later stages after a prompt completes.

Acceptance: prompt files invoke the intended roles, input placeholders are valid, all artifact links resolve, and verify skill commands agree with scripts and CI.

### M6. Story, changelog and kit dry-run

Tasks:
- Create `docs/LEAF-001/user-story.md` from the agreed reference scope and initialize `CHANGELOG.md` with an `[Unreleased]` section.
- Exercise status reporting, stage ordering, artifact routing, a blocked attempt to skip prerequisites, env-file denial, and one approval/revision cycle.
- Capture a kept/changed/new inventory and a Copilot-to-Claude terminology map for submission evidence.

Acceptance: dry-run proves the supported guards work and accurately records any manual fallback. The human reviews and approves the complete kit before the workflow proceeds to app requirements.

## 5. Part B: Run the SDLC for `LEAF-001`

Each step below is a separate approval gate. Use the existing numbered prompt files after they are retargeted; exact names may remain `1-requirements` through `8-pull-request` even though some prompts cover multiple workflow stages.

### Step 1. Intake and requirements

- Intake produces actors, goals, assumptions, open questions, risks and readiness in `intake-summary.md`.
- The requirements analyst asks numbered questions grouped by scope, inputs, outputs, errors, security and non-functional needs, with recommended defaults. The user decides; then produce testable `FR-n`/`NFR-n`, out-of-scope items, assumptions and a traceability table in `requirements.md`.
- Approval and optional commit of the requirements artifact only after the user confirms repository/branch workflow.

### Step 2. Architecture and API design

- Produce `architecture.md` with component and sequence diagrams, component ownership, types/errors, I/O boundaries, testing strategy, file layout, alternatives and requirement traceability.
- Produce `api-design.md` with routes, schemas, statuses, validation, escaping rules and receipt format.
- Stop after each artifact for approval; ensure every requirement maps to a component.

### Step 3. Design review

- Review correctness, security, error handling, testability, clarity, dependency risk and maintainability.
- Specifically consider XSS/Markdown injection, numeric overflow, overselling under concurrent orders, atomic JSON persistence, corrupt/missing data, duplicate names, empty inventory and receipt path safety.
- Record findings and `DR-n` decisions in `design-review.md`, then update affected design artifacts with a brief decision log. User resolves open decisions.

### Step 4. Implementation and test planning

- Produce dependency-ordered tasks, parallelizable waves, blocked tasks and blockers, acceptance criteria, risk notes and a Definition of Done in `impl-plan.md`.
- Produce `test-cases.md` mapping test IDs to FR/NFR coverage. Tests are implemented alongside code; skeletons, if created, must not be mistaken for passing tests.
- Approval before any implementation wave.

### Step 5. Implement in approved waves

Suggested dependency order (planner may refine with rationale):

| Wave | Scope | Example ownership |
|---:|---|---|
| 1 | Domain types, typed errors, validation, money helpers | Pure modules and unit tests |
| 2 | JSON persistence and injected file-system boundary | Storage and recovery tests |
| 3 | Item creation, duplicate handling, search and ratings | Item services and tests |
| 4 | Orders, stock validation, sequential IDs and concurrency behavior | Order services and tests |
| 5 | Markdown receipt generation and content escaping | Receipt renderer and tests |
| 6 | HTTP server, routes and Add/Search HTML pages | Server integration tests |
| 7 | Entry point, build/run wiring and end-to-end flows | Startup and integration tests |

For each approved wave: restate acceptance criteria, edit only planned files, add tests with implementation, run focused checks and the app verification skill, update `development-report.md`, summarize deviations, and stop for review/approval before the next wave.

### Step 6. Code review

- Review the agreed diff against `main` or the confirmed base branch and the approved requirements/design.
- Use the seven areas: Correctness, Security, Error Handling, Test Coverage, Code Clarity, DRY, Dependency Safety.
- Record findings with severity, file/location, scenario, recommendation and status in `code-review.md`. Do not silently edit production code as reviewer; fixes require a development task and regression test.

### Step 7. Full verification

- Run lint, formatting check, type check, unit tests, integration tests, build, coverage and dependency audit using the exact project scripts.
- Target at least 90% line and branch coverage for `src/**`, unless an approved design decision changes the target. No `.only` or `.skip` in final tests.
- Perform a clean-clone/CI-equivalent run when Git is available and record actual output in `verification.md` with a requirement-to-test matrix and limitations.
- Integration content-quality test: create an order and inspect its receipt for order ID, item, quantity, unit price, total and timestamp; verify arithmetic; verify missing optional fields show `Not Found`; reject `undefined`, `NaN`, `null`, `[object Object]`, unescaped special characters, file paths and secrets.
- Smoke-test add item, search, order, stock reduction, rating and receipt. Stop for verification approval.

### Step 8. PR preparation

- Update `CHANGELOG.md` and prepare `pr-description.md` with exactly: Summary, Changes Made, Test Evidence, Known Limitations, Reviewer Checklist.
- Account for every changed file and include only test output that was actually produced. Include CI evidence when available.
- Show the proposed Conventional Commit title and PR body; push/open a PR only after explicit user approval and confirmation of remote/base branch.

## 6. Application Scope Seed

The requirements stage must still ask clarifying questions. These are starting assumptions from the Claude reference, not decisions made on the user's behalf:

- Add Item page (`GET /`): create a plant using name, category, price, stock and optional description; list current items.
- Search page (`GET /search`): partial, case-insensitive search by name or category; show all fields; show `No plants found` when empty and `Not Found` for absent optional values.
- Orders: create an order for a valid quantity; reject invalid or over-stock requests; persist order, reduce stock and generate a Markdown receipt.
- Ratings: optional whole-number rating from 1 to 5; show average or `No ratings yet`.
- Persistence: local JSON data; missing or corrupt data starts empty without a crash.
- Suggested defaults to confirm: no user accounts; add-only inventory; reject duplicate names case-insensitively; sequential order IDs; integer cents internally; serialize stock updates; name/category/description limits of 80/40/500 characters; receipts under `data/receipts/<orderId>.md` and excluded from Git.
- Indicative routes: `POST /api/items`, `GET /api/items?q=`, `POST /api/orders`, `POST /api/items/:id/ratings`, `GET /api/orders/:id/receipt`. Final route contract belongs in `api-design.md`.

## 7. Whole-Project Definition of Done

- All 11 workflow stages have explicit human approval and all required `docs/LEAF-001/` artifacts are present.
- The app meets every approved functional and non-functional requirement; each requirement maps to at least one test.
- Lint, formatting, type-check, unit tests, integration tests and build pass; coverage and audit results meet the approved targets or are documented as limitations.
- Security cases, malformed/corrupt data, receipt quality and the end-to-end shop flow have test evidence.
- No secrets are committed or appear in logs/errors; runtime data and build artifacts are ignored.
- Code review findings are fixed or explicitly deferred with rationale.
- PR description has the five required sections; any PR/push is done only after user approval.
- Submission notes include Copilot-specific artifacts, test/CI evidence, screenshots of representative approval gates, and a concise Claude-to-Copilot feature mapping.

## 8. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Copilot hook or prompt capabilities differ from the reference | Verify installed-version support during M0; use explicit prompt/manual gates and document unsupported enforcement. |
| Specialists lose context across handoffs | Each agent names required input artifacts and output path; the main chat summarizes decisions and approvals. |
| Editable workflow state is mistaken for authorization | Require conversational approval; treat state as status metadata, not trusted authorization. |
| Starter instructions still describe doc-sync | Retarget and validate prompts, agents, skill, hooks and CI before running the app workflow. |
| Windows hook behavior differs | Use Node `.mjs`, test path logic with Windows and POSIX cases, and validate actual VS Code invocation. |
| Scope expands during implementation | Keep accepted requirements and explicit out-of-scope items authoritative; require an approval to change scope. |
| Verification passes only in the working tree | Run CI-equivalent commands from a clean checkout when repository metadata and remote access are available. |

## 9. Kickoff Prompt

Use this after reviewing the plan and confirming the starting environment:

> Read `IMPLEMENTATION_PLAN.md` and inspect the current workspace. Execute Part A one milestone at a time. Before each milestone, summarize its scope and files; after it, run the listed acceptance checks, show real results and stop for my explicit `approve`. Do not write application code until Part A is approved. Preserve Copilot conventions, do not access `.env*`, do not assume Git remotes or unsupported Copilot features, and stop to ask if the workspace conflicts with this plan.

After Part A is approved:

> Start the `LEAF-001` workflow from its current status. Use the Copilot prompts and specialist agents, ask me the requirements questions, and stop at every artifact and implementation-wave approval gate. Do not advance based on workflow-state edits alone.