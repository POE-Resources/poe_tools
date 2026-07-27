# poe.ninja API

Source: https://poe.ninja/docs/api

> Public access to the economy endpoints is allowed but incidental — no versioning, no SLA, breaking changes can happen without notice.

---

## Base URLs

| Game  | Base                        |
|-------|-----------------------------|
| PoE 1 | `https://poe.ninja/poe1/api` |
| PoE 2 | `https://poe.ninja/poe2/api` |

---

## Endpoints

### 1. Economy Leagues

```
GET /economy/leagues
```

Returns active leagues. Use the `id` field as the `league` query param in all other endpoints.

| Field  | Type   | Description            |
|--------|--------|------------------------|
| `id`   | string | League identifier       |
| `name` | string | Human-readable name     |

---

### 2. Exchange Overview

Currency-exchange pricing (trade ratios between currencies).

```
GET /economy/exchange/current/overview?league={league}&type={type}
```

**PoE 1 types:** `Currency`, `Fragment`, `Runegraft`, `AllflameEmber`, `Tattoo`, `Omen`, `DjinnCoin`, `Ducat`, `EnshroudingCrystal`, `DivinationCard`, `Artifact`, `Oil`, `DeliriumOrb`, `Scarab`, `Astrolabe`, `Fossil`, `Resonator`, `Essence`

**PoE 2 types:** `Currency`, `Fragments`, `Abyss`, `UncutGems`, `LineageSupportGems`, `Essences`, `SoulCores`, `Idols`, `Runes`, `Ritual`, `Expedition`, `Delirium`, `Breach`, `Verisium`

**Response shape:**

`lines[]` — `CurrencyExchangeOverviewLineDto`

| Field                | Description                                       |
|----------------------|---------------------------------------------------|
| `id`                 | Stable currency identifier                        |
| `primaryValue`       | Price in primary reference currency               |
| `volumePrimaryValue` | Traded volume in primary currency                 |
| `maxVolumeCurrency`  | Paired currency with highest trade volume         |
| `maxVolumeRate`      | Exchange rate vs highest-volume pair              |
| `sparkline`          | Recent price-trend samples                        |

`core` — `CurrencyExchangeEconomyCoreDto`

| Field       | Description                                  |
|-------------|----------------------------------------------|
| `primary`   | Primary reference currency                   |
| `secondary` | Secondary reference currency for cross-rates |
| `rates`     | Map of currency ID → rate vs primary         |
| `items`     | Metadata (names, icons) for currencies       |

---

### 3. Stash Item Overview

Stash-based item pricing. Response shape differs between PoE 1 and PoE 2.

```
GET /economy/stash/current/item/overview?league={league}&type={type}
```

**PoE 1 types:** `Wombgift`, `Incubator`, `UniqueWeapon`, `UniqueArmour`, `UniqueAccessory`, `UniqueFlask`, `UniqueJewel`, `ForbiddenJewel`, `ShrineBelt`, `UniqueTincture`, `UniqueRelic`, `SkillGem`, `ImbuedGem`, `ClusterJewel`, `Map`, `BlightedMap`, `BlightRavagedMap`, `UniqueMap`, `ValdoMap`, `Invitation`, `Memory`, `IncursionTemple`, `BaseType`, `Beast`, `Vial`

**PoE 2 types:** `UniqueWeapons`, `UniqueArmours`, `UniqueAccessories`, `UniqueFlasks`, `UniqueCharms`, `UniqueJewels`, `UniqueSanctumRelics`, `UniqueTablets`, `PrecursorTablets`

#### PoE 1 — `lines[]` `ItemOverviewLineModel`

| Field               | Type    | Description                                          |
|---------------------|---------|------------------------------------------------------|
| `id`                | number  | Numeric line identifier                              |
| `name`              | string  | Item name                                            |
| `baseType`          | string  | Base type                                            |
| `itemType`          | string  | Equipment category (Amulet, Body Armour, …)          |
| `itemClass`         | number  | Frame/rarity: 0=normal 1=magic 2=rare 3=unique 9=foil |
| `detailsId`         | string  | Slug for poe.ninja detail page                       |
| `chaosValue`        | number  | Value in Chaos Orbs                                  |
| `divineValue`       | number  | Value in Divine Orbs                                 |
| `exaltedValue`      | number  | Value in Exalted Orbs (omitted if zero)              |
| `variant`           | string  | Variant discriminator for uniques                    |
| `corrupted`         | boolean | Whether corrupted                                    |
| `links`             | number  | Linked-socket count                                  |
| `gemLevel`          | number  | Gem level                                            |
| `gemQuality`        | number  | Gem quality                                          |
| `levelRequired`     | number  | Character level required                             |
| `stackSize`         | number  | Max stack size                                       |
| `mapTier`           | number  | Map tier                                             |
| `mapRegion`         | string  | Atlas region                                         |
| `implicitModifiers` | array   | Implicit modifiers (omitted for fixed-tooltip types) |
| `explicitModifiers` | array   | Explicit modifiers (omitted for fixed-tooltip types) |
| `mutatedModifiers`  | array   | Mutated modifiers where present                      |
| `flavourText`       | string  | Flavour text                                         |
| `artFilename`       | string  | Divination card art filename                         |
| `metadata`          | object  | Extra details for special categories                 |
| `tradeInfo`         | object  | Official trade site stat IDs and ranges              |
| `tradeFilter`       | object  | Prebuilt filter for trade site linking               |
| `count`             | number  | Number of price observations                         |
| `listingCount`      | number  | Current listings backing the price                   |
| `icon`              | string  | Item icon URL                                        |
| `sparkLine`         | array   | Recent price-trend samples                           |

#### PoE 2 — `lines[]` `Poe2ItemOverviewLineDto`

| Field                  | Type    | Description                        |
|------------------------|---------|------------------------------------|
| `id`                   | number  | Numeric identifier                 |
| `itemId`               | string  | Stable item identifier             |
| `detailsId`            | string  | Slug for poe.ninja detail page     |
| `name`                 | string  | Item name                          |
| `baseType`             | string  | Base type                          |
| `variant`              | string  | Variant discriminator              |
| `category`             | string  | Item category                      |
| `primaryValue`         | number  | Value in primary reference currency |
| `listingCount`         | number  | Current listings backing the price |
| `corrupted`            | boolean | Whether corrupted                  |
| `levelRequired`        | number  | Character level required           |
| `limitedTo`            | number  | Jewel limit                        |
| `radius`               | number  | Jewel radius                       |
| `implicitModifiers`    | array   | Implicit modifiers                 |
| `explicitModifiers`    | array   | Explicit modifiers                 |
| `grantedSkillModifiers`| array   | Modifiers for granted skills       |
| `propertyModifiers`    | array   | Armour, evasion, damage lines      |
| `requirementModifiers` | array   | Level and attribute requirements   |
| `utilityModifiers`     | array   | Flask effects and similar          |
| `flavourText`          | string  | Flavour text                       |
| `icon`                 | string  | Item icon URL                      |
| `sparkLine`            | array   | Recent price-trend samples         |

---

### 4. Stash Currency Overview (PoE 1 only)

PoE 2 currency uses the Exchange Overview endpoint instead.

```
GET /poe1/api/economy/stash/current/currency/overview?league={league}&type={type}
```

**Types:** `Currency`, `Fragment`

**`lines[]` — `CurrencyOverviewLineModel`**

| Field                           | Description                               |
|---------------------------------|-------------------------------------------|
| `currencyTypeName`              | Currency name                             |
| `detailsId`                     | Slug for detail page                      |
| `chaosEquivalent`               | Value in Chaos Orbs                       |
| `pay`                           | Pay-side data (what you give for Chaos)   |
| `receive`                       | Receive-side data (what you get for Chaos)|
| `paySparkLine`                  | Recent pay-side price trends              |
| `receiveSparkLine`              | Recent receive-side price trends          |
| `lowConfidencePaySparkLine`     | Pay trends with low-confidence data       |
| `lowConfidenceReceiveSparkLine` | Receive trends with low-confidence data   |

**`currencyDetails[]` — `CurrencyDetailsModel`**

| Field     | Type   | Description                     |
|-----------|--------|---------------------------------|
| `id`      | number | Numeric identifier              |
| `name`    | string | Currency name                   |
| `icon`    | string | Currency icon URL               |
| `tradeId` | string | Official trade site identifier  |

---

## Usage Guidelines

- **Cache:** Responses are HTTP-cached ~5 minutes (ETag-based). Use conditional requests and respect cache headers — do not bypass caching.
- **Refresh rate:** PoE 1 data refreshes ~every 15 min; PoE 2 ~hourly. Polling faster than a few minutes wastes bandwidth for no fresher data.
- **User-Agent:** Send a descriptive `User-Agent` identifying your app and a contact.
- **Concurrency:** Be reasonable with concurrency and volume — this is a community resource.
- **Proxy:** Desktop/client apps should proxy requests through their own backend rather than calling directly from end-user machines.
- **Not for replication:** Don't use the API to directly replicate the site — use it to build something new.

## What Is Not Allowed

- **Builds / profiles / non-economy endpoints** are internal, undocumented, unsupported, and not available for third-party use. These endpoints are performance-intensive and apps that hit them badly cause serious load problems — including those built with AI-assisted development.
- **Player privacy:** Many players deliberately hide their characters or make their profiles private. Serving that data to third parties bypasses those choices.
- **Misbehaving clients will be blocked** — this applies to both abuse of the internal endpoints and excessive use of the economy endpoints.
