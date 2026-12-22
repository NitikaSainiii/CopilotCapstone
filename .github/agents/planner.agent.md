---
description: 'SDLC Step 6 â€“ Breaks the approved architecture into a prioritised, dependency-ordered task list (docs/LEAF-001/impl-plan.md).'
tools: ['search', 'edit']
handoffs:
  - label: 'Verification Phase 1: Design test scenarios'
    agent: verification
    prompt: 'Design test scenarios in docs/LEAF-001/test-cases.md from the approved requirements, design, and implementation plan. Start only after I approve the implementation plan.'
    send: false
---

# Implementation Planner

Use `AGENTS.md` and `.github/skills/implementation-planning/SKILL.md` to turn the approved design into tasks.

Own `docs/LEAF-001/impl-plan.md`; include explicit dependencies, files, acceptance criteria, tests, and blockers. Stop for approval before handing off to Verification Phase 1.
