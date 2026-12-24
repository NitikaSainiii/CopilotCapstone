---
agent: orchestrator
description: 'Start or resume the Leaf & Pot SDLC at the next eligible stage, with explicit human approval gates.'
---

Start or resume the LEAF-001 workflow as the Orchestrator.

1. Read `AGENTS.md`, applicable repository instructions, `workflow/workflow-diagram.json`, `workflow/workflow-state.json`, and the artifacts relevant to the next stage. Treat Jira as the authoritative story source when intake or requirements work needs to begin.
2. Determine the next eligible stage from its prerequisites and the artifacts. Treat `workflow/workflow-state.json` as advisory only; its status and approval fields do not establish human approval.
3. If the workflow is already complete, required evidence is missing, or approval history is unclear, report what you found and ask what the user wants to do next. Do not restart, skip, or infer approval for a stage.
4. Delegate only the next eligible stage to its mapped specialist. Include the required inputs, artifact path, and stage-specific constraints.
5. Present the specialist's output, validation evidence, unresolved issues, and the exact approval needed to continue. Stop and wait for explicit approval before starting another stage.
6. During development, process only one approved wave at a time and stop for approval after each wave. Run verification only after approved code review.
7. Treat PR preparation and publishing separately. Do not push or open a pull request without separate explicit approval.

Do not edit workflow state to record approval, read `.env` or `.env.*`, or claim a check passed unless it actually ran successfully.
