# Initial Architecture

## Logical components

```text
Browser UI
  ├── Project and task workspace
  ├── Diff and approval interface
  └── Audit timeline
          |
          v
Agent Orchestrator
  ├── Task planner
  ├── Permission policy
  └── Tool dispatcher
          |
          v
Local Runtime Adapter
  ├── Local model endpoint (optional, not yet implemented)
  └── Sandboxed validation runtime (not yet implemented)
```

## Component boundaries

- The web client presents tasks and proposed changes. It is not a trusted execution environment.
- The orchestrator validates every requested action against a narrow permission policy.
- The model adapter hides model-specific request/response formats and must support local endpoints only.
- Workspace operations are restricted to an explicitly selected project root.
- Validation runs in an isolated environment with resource and time limits.

## Device constraints

The OPPO A92 is the primary test device, not a guaranteed inference server. Before selecting a model, measure available memory, model footprint, token generation speed, thermal behavior, and battery impact. The web shell must remain useful when no model runtime is connected.

## Current implementation

Only the static web interface and project documentation are implemented. No model inference, backend, file mutation agent, or code execution sandbox is present yet.
