# poe-tools

A collection of Path of Exile utility scripts with shared types and an interactive TUI launcher.

Built with TypeScript + Node.js. Developed with [Claude Code](https://claude.ai/code).

---

## Requirements

- Node.js 18+
- npm

## Setup

```bash
git clone <repo>
cd poe_tools
npm install
```

On **NixOS** (or any system with Nix flakes), a dev shell is provided for any non-npm tooling:

```bash
nix develop
```

Node.js is expected to be available globally — the Nix shell does not manage it.

---

## Usage

### Interactive TUI

Run `./run` with no arguments to open the launcher:

```
./run
```

Use arrow keys to navigate into script folders, select a script, then configure its flags via prompts before it runs.

### Run a script directly

```bash
./run economy/skill-gem-prices
./run economy/skill-gem-prices -t 100 --corrupted
```

The `./run` wrapper accepts the script name in any of these forms:

```bash
./run economy/skill-gem-prices
./run scripts/economy/skill-gem-prices
./run scripts/economy/skill-gem-prices.ts
./run ./scripts/economy/skill-gem-prices.ts
```

---

## Scripts

### `economy/skill-gem-prices`

Fetches 20/20 skill gem prices for the current softcore trade league from poe.ninja. Counts gems above a chaos threshold broken down by socket color (Red / Green / Blue), then prints the top 10 most expensive.

```
Options:
  -t, --threshold <chaos>  Minimum chaos value to count (default: 25)
  --corrupted              Include corrupted gems (excluded by default)
  -h, --help               Show help
```

```bash
./run economy/skill-gem-prices
./run economy/skill-gem-prices -t 50
./run economy/skill-gem-prices -t 100 --corrupted
```

---

## Adding a script

1. Create `scripts/<category>/my-script.ts`
2. Import shared code via path aliases — `@/types` and `@/lib`
3. It will appear automatically in the TUI
4. Optionally register flag prompts in `tui.ts` under `SCRIPT_OPTIONS`

---

## Project structure

```
poe_tools/
├── run                  # Entry point — TUI launcher or direct script runner
├── tui.ts               # Interactive folder-navigable script picker
├── flake.nix            # Nix devshell for non-npm tools
├── types/               # Shared TypeScript interfaces
├── lib/                 # Shared utilities (gemColors, etc.)
├── scripts/
│   └── economy/         # Economy-related scripts
├── cache/               # Local data cache (gitignored)
└── docs/                # API and data source documentation
```

## Data sources

- **poe.ninja** — live economy prices
- **RePoE** — gem color/metadata extracted from GGG game files, cached locally for 4 hours

See [`docs/data-sources.md`](docs/data-sources.md) for full details.

---

*Built with [Claude Code](https://claude.ai/code) by Anthropic*
