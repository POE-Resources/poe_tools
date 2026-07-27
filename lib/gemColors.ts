import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type GemColor = "red" | "green" | "blue";

// ── Cache ─────────────────────────────────────────────────────────────────────

const LIB_DIR = dirname(fileURLToPath(import.meta.url));
const CACHE_FILE = join(LIB_DIR, "../cache/repoe-gems.json");
const CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 h — matches RePoE's update cadence
const REPOE_URL = "https://repoe-fork.github.io/gems_minimal.json";

interface RePoEGem {
  display_name: string;
  color: "r" | "g" | "b" | "w";
}

async function loadCached(): Promise<Record<string, RePoEGem> | null> {
  try {
    const s = await stat(CACHE_FILE);
    if (Date.now() - s.mtimeMs > CACHE_TTL_MS) return null;
    return JSON.parse(await readFile(CACHE_FILE, "utf8"));
  } catch {
    return null;
  }
}

async function fetchAndCache(): Promise<Record<string, RePoEGem>> {
  const res = await fetch(REPOE_URL, { headers: { "User-Agent": "poe-tools/0.1" } });
  if (!res.ok) throw new Error(`RePoE fetch failed: ${res.status}`);
  const data: Record<string, RePoEGem> = await res.json();
  await mkdir(join(LIB_DIR, "../cache"), { recursive: true });
  await writeFile(CACHE_FILE, JSON.stringify(data));
  return data;
}

function buildMap(raw: Record<string, RePoEGem>): Map<string, GemColor> {
  const map = new Map<string, GemColor>();
  const colorOf = { r: "red", g: "green", b: "blue" } as const;
  for (const gem of Object.values(raw)) {
    const color = colorOf[gem.color as keyof typeof colorOf];
    if (gem.display_name && color) map.set(gem.display_name, color);
  }
  return map;
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function loadGemColorMap(): Promise<Map<string, GemColor>> {
  try {
    const raw = (await loadCached()) ?? (await fetchAndCache());
    return buildMap(raw);
  } catch (err) {
    console.warn(
      `Warning: could not load RePoE gem data (${err instanceof Error ? err.message : err}), using static fallback.`,
    );
    return buildMap(STATIC_FALLBACK);
  }
}

// Resolves a gem name to a color with progressive fallback stripping.
export function resolveColor(name: string, map: Map<string, GemColor>): GemColor | null {
  // 1. Exact match
  if (map.has(name)) return map.get(name)!;
  // 2. Strip parenthesized variant suffix: "Cyclone (Cyclone of Tumult)" → "Cyclone"
  const noVariant = name.replace(/\s*\([^)]+\)\s*$/, "").trim();
  if (map.has(noVariant)) return map.get(noVariant)!;
  // 3. Strip "Awakened " / "Vaal " prefix
  const noPrefix = noVariant.replace(/^(Awakened |Vaal )/, "");
  if (map.has(noPrefix)) return map.get(noPrefix)!;
  // 4. Strip transfigured "of X" suffix: "Arc of Surging" → "Arc"
  const noOf = noPrefix.replace(/\s+of\s+\w+$/, "");
  if (noOf !== noPrefix && map.has(noOf)) return map.get(noOf)!;
  return null;
}

// ── Static fallback ───────────────────────────────────────────────────────────
// Used only if the RePoE fetch fails and there is no local cache.

const STATIC_FALLBACK: Record<string, RePoEGem> = Object.fromEntries(
  (
    [
      // Blue (Intelligence)
      ["animate guardian", "b"], ["animate weapon", "b"], ["arc", "b"],
      ["armageddon brand", "b"], ["ball lightning", "b"], ["bladefall", "b"],
      ["blade vortex", "b"], ["blight", "b"], ["bodyswap", "b"], ["bone nova", "b"],
      ["cold snap", "b"], ["crackling lance", "b"], ["dark pact", "b"],
      ["desecrate", "b"], ["detonate dead", "b"], ["divine ire", "b"],
      ["essence drain", "b"], ["ethereal knives", "b"], ["fireball", "b"],
      ["firestorm", "b"], ["firetrap", "b"], ["flame surge", "b"],
      ["flame wall", "b"], ["freezing pulse", "b"], ["glacial cascade", "b"],
      ["ice nova", "b"], ["ice spear", "b"], ["incinerate", "b"],
      ["lightning tendrils", "b"], ["magma orb", "b"], ["orb of storms", "b"],
      ["purifying flame", "b"], ["raise spectre", "b"], ["raise zombie", "b"],
      ["reap", "b"], ["scorching ray", "b"], ["spark", "b"], ["storm brand", "b"],
      ["storm burst", "b"], ["storm call", "b"], ["stormbind", "b"],
      ["summon holy relic", "b"], ["summon raging spirit", "b"],
      ["summon skeletons", "b"], ["absolution", "b"], ["temporal rift", "b"],
      ["void sphere", "b"], ["volatile dead", "b"], ["vortex", "b"],
      ["wave of conviction", "b"], ["wintertide brand", "b"],
      ["clarity", "b"], ["discipline", "b"], ["hatred", "b"],
      ["herald of ice", "b"], ["herald of thunder", "b"], ["malevolence", "b"],
      ["purity of elements", "b"], ["purity of fire", "b"],
      ["purity of ice", "b"], ["purity of lightning", "b"],
      ["wrath", "b"], ["zealotry", "b"],
      ["conductivity", "b"], ["despair", "b"], ["elemental weakness", "b"],
      ["enfeeble", "b"], ["flammability", "b"], ["frostbite", "b"],
      ["temporal chains", "b"], ["vulnerability", "b"],
      ["added cold damage support", "b"], ["added lightning damage support", "b"],
      ["arcane surge support", "b"], ["bonechill support", "b"],
      ["cast while channelling support", "b"], ["concentrated effect support", "b"],
      ["controlled destruction support", "b"], ["elemental focus support", "b"],
      ["empower support", "b"], ["enhance support", "b"], ["enlighten support", "b"],
      ["faster casting support", "b"], ["hex bloom support", "b"],
      ["hypothermia support", "b"], ["intensify support", "b"],
      ["less duration support", "b"], ["minion damage support", "b"],
      ["minion life support", "b"], ["minion speed support", "b"],
      ["spell cascade support", "b"], ["spell echo support", "b"],
      ["unleash support", "b"],
      // Green (Dexterity)
      ["barrage", "g"], ["blast rain", "g"], ["blade flurry", "g"],
      ["burning arrow", "g"], ["caustic arrow", "g"], ["cobra lash", "g"],
      ["dash", "g"], ["elemental hit", "g"], ["explosive arrow", "g"],
      ["flicker strike", "g"], ["frenzy", "g"], ["frost blades", "g"],
      ["galvanic arrow", "g"], ["ice shot", "g"], ["kinetic blast", "g"],
      ["lightning arrow", "g"], ["power siphon", "g"], ["rain of arrows", "g"],
      ["reave", "g"], ["scourge arrow", "g"], ["seismic trap", "g"],
      ["shrapnel ballista", "g"], ["siege ballista", "g"], ["artillery ballista", "g"],
      ["split arrow", "g"], ["tornado shot", "g"], ["toxic rain", "g"],
      ["venom gyre", "g"], ["whirling blades", "g"],
      ["grace", "g"], ["haste", "g"], ["herald of agony", "g"], ["precision", "g"],
      ["poacher's mark", "g"],
      ["arrow nova support", "g"], ["chain support", "g"],
      ["chance to poison support", "g"], ["cluster traps support", "g"],
      ["deadly ailments support", "g"], ["faster attacks support", "g"],
      ["faster projectiles support", "g"], ["fork support", "g"],
      ["greater multiple projectiles support", "g"],
      ["lesser multiple projectiles support", "g"],
      ["mirage archer support", "g"], ["nightblade support", "g"],
      ["pierce support", "g"], ["poison support", "g"],
      ["point blank support", "g"], ["predator support", "g"],
      ["slower projectiles support", "g"], ["swift affliction support", "g"],
      ["trap support", "g"], ["trap and mine damage support", "g"],
      ["unbound ailments support", "g"], ["vicious projectiles support", "g"],
      ["void manipulation support", "g"],
      // Red (Strength)
      ["ancestral protector", "r"], ["ancestral warchief", "r"],
      ["bladestorm", "r"], ["cleave", "r"], ["cyclone", "r"],
      ["dominating blow", "r"], ["double strike", "r"], ["dual strike", "r"],
      ["earthquake", "r"], ["enduring cry", "r"], ["explosive strike", "r"],
      ["general's cry", "r"], ["ground slam", "r"], ["heavy strike", "r"],
      ["infernal blow", "r"], ["lancing steel", "r"], ["lacerate", "r"],
      ["leap slam", "r"], ["molten strike", "r"], ["perforate", "r"],
      ["rage", "r"], ["rallying cry", "r"], ["seismic cry", "r"],
      ["shield charge", "r"], ["shockwave totem", "r"], ["smite", "r"],
      ["splitting steel", "r"], ["static strike", "r"], ["sunder", "r"],
      ["supercharged slam", "r"], ["sweep", "r"], ["tectonic slam", "r"],
      ["volcanic fissure", "r"],
      ["anger", "r"], ["defiance banner", "r"], ["determination", "r"],
      ["dread banner", "r"], ["herald of ash", "r"], ["herald of blood", "r"],
      ["herald of purity", "r"], ["pride", "r"], ["vitality", "r"],
      ["war banner", "r"], ["warlord's mark", "r"],
      ["added fire damage support", "r"], ["ancestral call support", "r"],
      ["bloodthirst support", "r"], ["brutality support", "r"],
      ["burning damage support", "r"], ["chance to bleed support", "r"],
      ["close combat support", "r"], ["fist of war support", "r"],
      ["fortify support", "r"], ["impale support", "r"],
      ["iron grip support", "r"], ["iron will support", "r"],
      ["melee physical damage support", "r"], ["multistrike support", "r"],
      ["rage support", "r"], ["ruthless support", "r"],
      ["stun support", "r"], ["trauma support", "r"],
    ] as [string, "r" | "g" | "b"][]
  ).map(([name, color]) => [name, { display_name: name, color }]),
);
