---
name: architecture-design
description: "Use when proposing the Leaf & Pot system architecture, component boundaries, data flow, persistence, error model, technology choices, and requirement traceability."
---

# Architecture Design

## Purpose

Translate approved requirements into a testable, appropriately small system design that fits the existing Node.js and TypeScript repository.

## When to Use

Use for the Architect agent after requirements are approved and before design review or production implementation.

## Inputs

- Approved `docs/LEAF-001/requirements.md`.
- Current `package.json`, `tsconfig*.json`, `eslint.config.mjs`, source layout, tests, and CI configuration.
- Repository constraints from `AGENTS.md` and applicable scoped instructions.

## Execution Steps

1. Confirm requirements approval; stop if they remain draft or unresolved user decisions affect the design.
2. Inspect existing project boundaries and versions rather than assuming them.
3. Map each FR/NFR to one or more components and identify side effects at module boundaries.
4. Define request/data flows, core types, validation and error behavior, persistence and concurrency boundaries.
5. Choose the simplest technology that meets approved requirements; prefer built-ins and existing dependencies.
6. Describe testing seams, deterministic fakes, file layout, and any build or CI changes.
7. Record alternatives, risks, and questions for design review.
8. Write `docs/LEAF-001/architecture.md`, summarize decisions, and wait for approval.

## Guidelines

- Keep process, HTTP, clock, and file-system I/O at explicit boundaries; make core domain logic deterministic and testable.
- Represent money as integer cents; use atomic JSON persistence for state changes.
- Avoid dependencies unless a requirement warrants one and the tradeoff is explained.
- Do not write production code or mark workflow metadata as approval.
- Keep diagrams consistent with the named modules, flows, and traceability table.

## Expected Output

`architecture.md` containing goals and requirement IDs; Mermaid component and sequence diagrams; a component table; TypeScript type/interface sketches; error model; technology choices and alternatives; testing strategy; file/CI impact; requirement-to-component traceability; and risks/open questions.

## Traceability Example

| Requirement | Component | Verification |
| --- | --- | --- |
| FR-1 | `PlantStore` | Unit test for valid and duplicate names |