# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Launch the interactive TUI (script picker + flag configuration)
./run

# Run a script directly, bypassing the TUI
./run economy/skill-gem-prices
./run scripts/economy/skill-gem-prices.ts   # all forms are equivalent
./run ./scripts/economy/skill-gem-prices.ts

# Type-check all files
npm run check

# Enter the Nix dev shell (for non-npm tooling)
nix develop
```

## Architecture

A flat collection of independently runnable TypeScript scripts that share common types and utilities.

- `tui.ts` — interactive launcher at the project root. Navigates `scripts/` folder by folder and collects flags via prompts before running. Launched by `./run` with no args.
- `scripts/` — runnable entry points organised into subfolders by category (e.g. `economy/`). Run via `./run <name>` or through the TUI.
- `types/index.ts` — shared TypeScript interfaces and types, imported as `@/types`.
- `lib/index.ts` — shared utility functions, imported as `@/lib`.
- `lib/gemColors.ts` — gem socket color lookup. Fetches from RePoE on first use, caches to `cache/repoe-gems.json` for 4 hours.
- `docs/` — markdown documentation for APIs, data sources, etc.
- `cache/` — local cache for external data fetches. Gitignored except for `.gitkeep`.
- `flake.nix` — Nix devshell for non-npm tools (Node.js is installed globally, not via Nix).

## Adding a new script

1. Create `scripts/<category>/my-script.ts`. Import shared code using the `@/` path alias:

```ts
import type { PoeItem } from "@/types";
import { formatItem } from "@/lib";
```

2. Run it with `./run <category>/my-script` or pick it from the TUI.

3. To add flag prompts in the TUI, register an entry in the `SCRIPT_OPTIONS` map in `tui.ts`.

## Path aliases

`@/*` resolves to the project root. Use `@/types` and `@/lib` for shared code rather than relative paths.
