# Documentation Index

Canonical navigation map for this repository's documentation. When adding, removing, renaming, or moving any file under `docs/`, update this file in the same commit.

---

## Core Docs

| Path | Purpose |
|---|---|
| [`INDEX.md`](INDEX.md) | This file — documentation navigation map |
| [`PRD.md`](PRD.md) | Product requirements, scope, users, and success criteria |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Runtime topology, component responsibilities, routing, and state boundaries |
| [`CONVENTIONS.md`](CONVENTIONS.md) | Coding standards, naming rules, and frontend implementation patterns |
| [`DECISIONS.md`](DECISIONS.md) | Architectural decision log |
| [`ENV_VARS.md`](ENV_VARS.md) | Environment variable and secret matrix |
| [`TESTING.md`](TESTING.md) | Verification strategy and testing guidance |
| [`guide-release.md`](guide-release.md) | Putting the guide live on both sites: order, checks, and the way back |
| [`CV.md`](CV.md) | CV subsystem: `resume.json` source, on-site + print renderers, PDF export, and verification |
| [`CLOO.md`](CLOO.md) | Implemented Cloo project showcase: simulator boundary, content, controls, styling, and verification |
| [`macos-redesign.md`](macos-redesign.md) | Canonical macOS desktop redesign direction |
| [`styling.md`](styling.md) | Visual contract: Liquid Glass materials, color tokens, motion, and Tailwind rules |
| [`AGENTS_EX.md`](AGENTS_EX.md) | Source template notes for the agent guide structure |
| [`../Improvements.md`](../Improvements.md) | Prioritized improvement backlog from the 2026-07-17 recruiter/manager portfolio review |
| [`../README.md`](../README.md) | Visitor-facing repo README: pitch, hero screenshot, quick start, doc links |
| [`media/`](media/) | Repo media assets (README hero screenshot) |
| [`assets/project-icon-prompts.json`](assets/project-icon-prompts.json) | Where the app icons come from (no prompts: they are hand-written SVG) |

---

## Workboard

| Path | Purpose |
|---|---|
| [`workboard.json`](workboard.json) | Active task queue |
| [`workboard.schema.json`](workboard.schema.json) | JSON Schema contract for workboard structure |
| [`workboard.md`](workboard.md) | Workboard semantics, field definitions, and agent usage rules |

---

## Maintenance Rules

- Update this file whenever docs are added, removed, renamed, or moved.
- Keep root [`../AGENTS.md`](../AGENTS.md) aligned with these docs when canonical guidance changes.
- Link to `macos-redesign.md` for detailed design direction instead of restating it everywhere.
