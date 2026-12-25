# KaiserTech Developer AI

**KaiserTechSolution (KTS)** — a local-first AI software engineering workspace designed for practical development workflows in Tanzania.

## Mission

Build a web-based developer assistant that helps users understand repositories, plan engineering tasks, propose code changes, review diffs, and run safe checks. The system must be useful on constrained devices and transparent about what it can and cannot execute.

## Confirmed project constraints

- **Budget:** TSh 0; avoid mandatory paid APIs and services.
- **Primary device:** OPPO A92, Android, 8 GB RAM, 128 GB storage.
- **Development workflow:** GitHub and ChatGPT-connected capabilities; no Termux requirement.
- **Product:** responsive web application.
- **AI strategy:** local models only. No cloud-model dependency in the product architecture.
- **Market:** Tanzania first, with Kiswahili-friendly UX.

## Architecture direction

1. **Web client:** lightweight, responsive interface for project tasks and review.
2. **Agent orchestrator:** explicit task planning and bounded tool permissions.
3. **Model adapter:** provider-neutral interface for locally hosted/in-browser inference.
4. **Workspace layer:** scoped file reads and proposed file writes.
5. **Validation layer:** formatting, static checks, tests, and review reports.
6. **Audit layer:** record actions, approvals, and outcomes without storing secrets.

A browser-only page cannot safely or reliably run arbitrary shell commands or a large language model. Local inference and code execution therefore require a separately installed runtime or supported local service. Hardware performance must be measured before choosing a model.

## Safety requirements

- Never execute model-generated shell commands automatically.
- Display proposed changes as reviewable diffs before applying them.
- Keep backups and support rollback for file modifications.
- Treat repository files, user input, and model output as untrusted data.
- Require explicit approval for destructive actions, publishing, and operations outside the project workspace.
- Never commit API keys, passwords, access tokens, or other secrets.
- Report failed operations honestly; do not mark incomplete features as implemented.

## Roadmap

- [x] Confirm repository access and project constraints.
- [x] Establish project mission, architecture direction, and safety requirements.
- [ ] Build the lightweight web application shell.
- [ ] Add project/task workspace and diff review.
- [ ] Define local model adapter contract.
- [ ] Implement bounded planning and tool permissions.
- [ ] Add validation workflow and tests.
- [ ] Benchmark small quantized local models on target hardware.

## Current status

Foundation documentation is in progress. The autonomous coding agent, local inference runtime, and execution sandbox are **not yet implemented**.
