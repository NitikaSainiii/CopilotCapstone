# LEAF-001 Intake Summary

## Jira source

- Key: `EPMCDMETST-82106`
- Issue: [Implement Plant and Customer Order Management with Inventory Tracking and Receipt Generation](https://jiraeu.epam.com/browse/EPMCDMETST-82106)
- Type: Story
- Status: Open

## Project

Leaf & Pot is a small plant-shop inventory and ordering application.

## Actors

- Shop operator

## Goals

- Maintain plant inventory
- Search inventory
- Create orders safely
- Generate readable Markdown receipts
- Accept optional ratings

## Known risks

- Overselling under concurrent orders
- Corrupt or missing JSON state
- Numeric overflow and invalid cents
- HTML and Markdown injection
- Path traversal in receipt handling
- Duplicate inventory names

## Initial assumptions

- No customer accounts are required
- Plant names are unique case-insensitively
- Order IDs are sequential
- Missing optional fields display as `Not Found`
- Runtime state and generated receipts remain outside Git version control

## Required approvals

Each requirements, architecture, API design, design review, implementation-plan and testing-design artifact requires explicit user approval before later stages start.

## Current stage

Intake complete; requirements clarification may begin after specialist readiness and human approval of the intake gate.
