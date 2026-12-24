# Changelog

## [Unreleased]

### Added

- Leaf & Pot inventory, search, ratings and order application
- Atomic JSON persistence and Markdown receipt generation
- Native HTTP API and HTML inventory/search pages
- Unit and integration test coverage
- Leaf & Pot Copilot agents, prompts, instructions and verification skill

### Changed

- Retargeted the starter workflow and CI from doc-sync to Leaf & Pot

### Security

- HTML and Markdown content escaping
- Corrupt or missing data recovery
- Serialized stock updates to prevent overselling
- Bounded HTTP request bodies and isolated in-memory state until persistence succeeds
- Updated development dependencies; full npm audit passes

### Fixed

- Corrected Jira MCP `.env` setup documentation and Prettier hook configuration
- Replaced stale verification instructions and expanded requirement-to-test traceability
- Recorded current verification results and retrospective code/design reviews
