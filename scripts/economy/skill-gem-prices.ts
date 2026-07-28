// Usage: ./run economy/skill-gem-prices [-t <chaos>] [--corrupted] [--all]
//   -t, --threshold  Min chaos value to count (default: 25)
//   --corrupted      Include corrupted gems (excluded by default)
//   --all            Include all gems, not just Divine Font transfigured

import { parseArgs } from "node:util";
import { loadGemColorMap, resolveColor } from "@/lib/gemColors";

// ── Types ────────────────────────────────────────────────────────────────────

interface League {
  id: string;
  name: string;
}

interface GemLine {
  id: number;
  name: string;
  chaosValue: number;
  divineValue: number;
  gemLevel: number;
  gemQuality: number;
  corrupted?: boolean;
  count: number;
  listingCount: number;
  tradeFilter?: { query: { type: { discriminator: string } } };
}

// ── CLI args ─────────────────────────────────────────────────────────────────

const { values: args } = parseArgs({
  args: process.argv.slice(2),
  options: {
    threshold: { type: "string", short: "t", default: "25" },
    corrupted: { type: "boolean", default: false },
    all: { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (args.help) {
  console.log(`
Usage: ./run economy/skill-gem-prices [options]

Fetches 20/20 skill gem prices from poe.ninja for the current SC trade league.
Gem color data is sourced from RePoE (GGG game files) and cached locally for 4h.

Options:
  -t, --threshold <chaos>  Minimum chaos value to include in color counts (default: 25)
  --corrupted              Include corrupted gems (excluded by default)
  --all                    Include all gems, not just Divine Font transfigured (default: transfigured only)
  -h, --help               Show this help message
  `.trim());
  process.exit(0);
}

const threshold = parseFloat(args.threshold ?? "25");
if (isNaN(threshold) || threshold < 0) {
  console.error("--threshold / -t must be a non-negative number");
  process.exit(1);
}

const includeCorrupted = args.corrupted ?? false;
const fontOnly = !(args.all ?? false);

const isTransfigured = (gem: GemLine) =>
  gem.tradeFilter?.query?.type?.discriminator?.startsWith("alt_") ?? false;

// "of Trarthus" gems are Allflame Ember exclusives — not obtainable via the Divine Font
const isDivineFontGem = (gem: GemLine) =>
  isTransfigured(gem) && !gem.name.includes("of Trarthus");

// ── API ───────────────────────────────────────────────────────────────────────

const HEADERS = {
  "User-Agent": "poe-tools/0.1",
};

async function fetchLeagues(): Promise<League[]> {
  const res = await fetch("https://poe.ninja/poe1/api/economy/leagues", { headers: HEADERS });
  if (!res.ok) throw new Error(`Leagues fetch failed: ${res.status}`);
  return res.json() as Promise<League[]>;
}

function findSCLeague(leagues: League[]): League {
  const sc = leagues.find(
    l => !l.name.toLowerCase().includes("hardcore") && !l.name.toLowerCase().includes("standard"),
  );
  return sc ?? leagues[0]!;
}

async function fetchSkillGems(leagueId: string): Promise<GemLine[]> {
  const url =
    `https://poe.ninja/poe1/api/economy/stash/current/item/overview` +
    `?league=${encodeURIComponent(leagueId)}&type=SkillGem`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`Gem data fetch failed: ${res.status}`);
  const data = (await res.json()) as { lines: GemLine[] };
  return data.lines;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const [leagues, colorMap] = await Promise.all([fetchLeagues(), loadGemColorMap()]);
  const league = findSCLeague(leagues);
  console.log(`League : ${league.name}`);

  const allGems = await fetchSkillGems(league.id);

  // Filter to exactly level 20 / quality 20, optionally excluding corrupted / non-transfigured
  const gems = allGems.filter(
    g =>
      g.gemLevel === 20 &&
      g.gemQuality === 20 &&
      (includeCorrupted || !g.corrupted) &&
      (!fontOnly || isDivineFontGem(g)),
  );
  const notes = [
    !includeCorrupted ? "uncorrupted only" : "",
    fontOnly ? "Divine Font transfigured" : "",
  ].filter(Boolean).join(", ");
  console.log("20/20 gems found : " + gems.length + (notes ? ` (${notes})` : ""));

  // Count gems by color — totals across all 20/20 gems, above only those >= threshold
  const above = gems.filter(g => g.chaosValue >= threshold);
  const counts = { red: 0, green: 0, blue: 0, unknown: 0 };
  const totals = { red: 0, green: 0, blue: 0, unknown: 0 };

  for (const gem of gems) {
    const color = resolveColor(gem.name, colorMap);
    if (color) totals[color]++;
    else totals.unknown++;
  }
  for (const gem of above) {
    const color = resolveColor(gem.name, colorMap);
    if (color) counts[color]++;
    else counts.unknown++;
  }

  const pct = (n: number, d: number) => d === 0 ? "0%" : `${((n / d) * 100).toFixed(1)}%`;

  console.log(`\nGems >= ${threshold}c  (${above.length} / ${gems.length} total)`);
  console.log(`  Red     : ${counts.red} / ${totals.red} (${pct(counts.red, totals.red)})`);
  console.log(`  Green   : ${counts.green} / ${totals.green} (${pct(counts.green, totals.green)})`);
  console.log(`  Blue    : ${counts.blue} / ${totals.blue} (${pct(counts.blue, totals.blue)})`);
  if (totals.unknown > 0) console.log(`  Unknown : ${counts.unknown} / ${totals.unknown} (${pct(counts.unknown, totals.unknown)})`);

  // Top 10 most expensive
  const top10 = [...gems].sort((a, b) => b.chaosValue - a.chaosValue).slice(0, 10);

  const label = (name: string) => {
    const c = resolveColor(name, colorMap);
    return c === "red" ? "[Red  ]" : c === "green" ? "[Green]" : c === "blue" ? "[Blue ]" : "[?    ]";
  };

  const heading = fontOnly
    ? "\n── Top 10 most expensive 20/20 transfigured gems (Divine Font) ──"
    : "\n── Top 10 most expensive 20/20 gems ─────────────────────────────";
  console.log(heading);
  for (let i = 0; i < top10.length; i++) {
    const gem = top10[i]!;
    const corr = gem.corrupted ? " [c]" : "    ";
    const nameCol = (gem.name + corr).padEnd(50);
    const chaos = `${gem.chaosValue.toFixed(0)}c`.padStart(7);
    const divine = `(${gem.divineValue.toFixed(2)} div)`;
    console.log(` ${String(i + 1).padStart(2)}. ${label(gem.name)} ${nameCol} ${chaos}  ${divine}`);
  }
}

main().catch(err => {
  console.error("Error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
