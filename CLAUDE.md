# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Run a script
./run <script-name>          # e.g. ./run example
./run scripts/foo.ts         # all forms are equivalent
./run ./scripts/foo.ts

# Type-check all files
npm run check

# Enter the Nix dev shell (for non-npm tooling)
nix develop
```

## Architecture

A flat collection of independently runnable TypeScript scripts that share common types and utilities.

- `scripts/` — runnable entry points, one file per tool. Run via `./run <name>`.
- `types/index.ts` — shared TypeScript interfaces and types, imported as `@/types`.
- `lib/index.ts` — shared utility functions, imported as `@/lib`.
- `docs/` — generated markdown documentation files.
- `flake.nix` — Nix devshell for non-npm tools (Node.js is installed globally, not via Nix).

## Adding a new script

Create `scripts/my-script.ts`. Import shared code using the `@/` path alias (maps to the project root):

```ts
import type { PoeItem } from "@/types";
import { formatItem } from "@/lib";
```

Then run it with `./run my-script`.

## Path aliases

`@/*` resolves to the project root. Use `@/types` and `@/lib` for shared code rather than relative paths.
