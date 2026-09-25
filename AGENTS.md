# Project Instructions

## Shared project memory

- Use `repl-ez-pz-vault/` as the shared memory for this project only. Do not store unrelated projects or global user preferences there.
- At the start of each task, read `repl-ez-pz-vault/Index.md`. When looking for information, search the vault first and read relevant notes before searching source code, other documentation, or external sources.
- Verify notes against current code and instructions before relying on them; memory is context, not a replacement for current evidence or instructions.
- When you learn something useful for future work, write it to the vault during the task or before finishing. Record project decisions and their reasons, user requirements, verified behavior, useful discoveries, and unresolved questions. Skip routine logs, secrets, and transient output.
- Update existing topic notes where possible, correct stale information, and link new notes from `Index.md`. Use English Markdown, Obsidian-compatible links, and dates and source paths for factual notes. Clearly distinguish verified facts from assumptions and open questions.
- Keep notes concise and maintainable. Preserve user-authored content and leave `.obsidian/` settings alone unless asked to change them.

## Architecture

- Use TypeScript and maintain strong types throughout the codebase.
- Avoid magic strings when a typed abstraction is practical.
- Keep composition logic independent from Strudel's audio implementation whenever possible.
- Keep Strudel integration thin and isolated at the application's edges.

## Development

- Implement features incrementally, one feature at a time.
- Add unit tests for every significant feature and run the relevant tests after implementation.
- Write code and comments in English.
- Keep an up-to-date example file in the folder for each feature.
