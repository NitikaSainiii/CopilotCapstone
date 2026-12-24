---
agent: requirements-analyst
description: 'SDLC Step 2 - Clarify the approved intake and capture requirements.md'
---

Fetch Jira issue `${input:jiraIssue:EPMCDMETST-82106}` using an authenticated Jira integration or Jira MCP. Treat the Jira issue as the authoritative user story.

First extract and restate the Jira title, description, acceptance criteria and relevant metadata in a concise source summary. Ask clarifying questions before writing requirements, numbered and grouped by scope, inputs, outputs, errors, security and non-functionals, with a recommended default for each.

After the user answers, write `docs/LEAF-001/requirements.md`, including Jira issue key, title and source URL in the overview. Stop for approval before starting architecture.
