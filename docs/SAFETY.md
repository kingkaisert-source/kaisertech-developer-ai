# Safety and Permission Policy

## Default-deny rules

1. No arbitrary shell execution from model output.
2. No writes outside the selected workspace.
3. No automatic deletion, publishing, deployment, or credential changes.
4. No secrets in prompts, browser storage, source files, or logs.
5. No network access for an agent tool unless a future policy explicitly allows a specific destination and operation.

## Proposed change lifecycle

1. Read only files inside the selected workspace.
2. Produce a proposed patch.
3. Validate patch paths and reject traversal, symlink escapes, and unexpected binary changes.
4. Display the complete diff to the user.
5. Obtain explicit approval.
6. Apply the patch with a backup or version-control checkpoint.
7. Run allowlisted checks in a sandbox.
8. Report changed files, checks, failures, and rollback information.

## Trust boundaries

Repository content, issue text, comments, generated code, and model responses are untrusted. They may contain prompt injection or malicious instructions. They must never override system policy or grant new permissions.

## Status

These are design requirements. Enforcement code and sandboxing have not yet been implemented.
