# Data Sources

## poe.ninja

**URL:** https://poe.ninja  
**API base:** https://poe.ninja/poe1/api  
**Used for:** Live economy data — item prices, gem prices, currency rates  
**Auth:** None  
**Rate limiting:** HTTP cache ~5 min (ETag-based). Data refreshes every ~15 min (PoE 1). Don't poll faster than a few minutes.  
**Stability:** No versioning, no SLA. Breaking changes can happen without notice.  
**Full API reference:** [docs/poe-ninja-api.md](poe-ninja-api.md)

---

## RePoE

**URL:** https://repoe-fork.github.io  
**Used for:** Static gem metadata — socket color (Red/Green/Blue), tags, display names  
**Endpoint:** `GET https://repoe-fork.github.io/gems_minimal.json`  
**Auth:** None  
**Rate limiting:** None stated. Single request returns all gems (~2.7 MB).  
**Cache:** Stored locally in `cache/repoe-gems.json`, refreshed every 4 hours.  
**Update cadence:** Checks GGG's patch CDN every 4 hours, auto-exports on new patch. Current data is always for the live game version.  
**Data origin:** Extracted directly from GGG's game files (`.dat` binary tables) via PyPoE. Not scraped from the wiki or API — as authoritative as it gets.  
**License:** Code is MIT. The data itself is GGG's property — use in accordance with GGG's Terms of Use.  
**Format stability:** No guarantees. File format may change with GGG patches.  
**Repo:** https://github.com/repoe-fork/repoe

### Available data files

All files served from `https://repoe-fork.github.io/<filename>`.

| File | Contents |
|------|----------|
| `gems.json` | Full skill gem data including mod-provided gem effects |
| `gems_minimal.json` | Slim gem data — display name, socket color, tags *(used by this project)* |
| `gem_tags.json` | Complete gem tag listing with internal identifiers |
| `base_items.json` | Base item types — inventory size, class, tags, attribute requirements |
| `item_classes.json` | Item class definitions and Shaper/Elder tags |
| `tags.json` | All item tags used across the game |
| `mods.json` | Mod identifiers, applicable item types, and stat values |
| `mod_types.json` | Mod type classifications, fossil crafting tags |
| `stat_translations.json` | Maps internal stat IDs + values → human-readable in-game text |
| `stats.json` | Stat identifiers, local properties, main/off-hand aliasing |
| `crafting_bench_options.json` | Master crafting options by level and item type |
| `essences.json` | Essence spawning data across item classes and tiers |
| `fossils.json` | Fossil spawning mods and their effects |
| `cluster_jewels.json` | Cluster jewel generation and passive tree influence |
| `cluster_jewel_notables.json` | Notable and keystone passives for cluster jewels |
| `uniques.json` | Unique item names and associated artwork |
| `characters.json` | Player character class base stat values |
| `default_monster_stats.json` | Monster base stat values by level |
| `active_skill_types.json` | Active skill type listings |
| `cost_types.json` | Resource cost type definitions |
| `npc_master.json` | Master signature modifications and item compatibility |
| `flavour.json` | In-game flavour text references |
