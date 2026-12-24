# Leaf & Pot Baseline

## Repository state

- Target repository: `NitikaSainiii/CopilotCapstone`
- Implementation branch: `CopilotProject`
- Starting reference: `NitikaSainiii/ClaudeCapstone`
- Current Node.js: 24.21.0
- Current npm: 11.19.0
- Target Node.js: 20+

## Reference findings

The Claude reference contains a baseline `.claude` kit and implementation plan. It does not contain a completed plant-shop application.

The Copilot adaptation preserves the following concepts:

- Specialist roles
- Numbered stage prompts
- Shared project rules
- Environment denial and formatting hooks
- Verification skills
- Human approval gates
- Requirement, design, review and PR artifacts

Claude slash-command folders are not used. Copilot prompt files under `.github/prompts/` are the entry points instead.

## Existing assets

Reusable:

- Seven specialist agent files
- Eight stage prompt files
- Verification skill structure
- Hook scripts and hook configuration
- Node.js CI workflow
- Current implementation plan as interim guidance

Must be retargeted:

- Doc-sync instructions
- Doc-sync verification skill
- Doc-sync-specific hook or workflow assumptions
- Agent and prompt descriptions
- README and project metadata

## Baseline checks

- Repository remote and branch context are recorded.
- Claude command folders are explicitly excluded from this adaptation.
- No application source exists yet.
- No toolchain dependencies are recorded until package installation succeeds.

## Baseline acceptance

Phase 1 may proceed once package metadata and local verification commands are installed and pass without application source.
