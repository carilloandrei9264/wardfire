# Terrain Art

**Version:** 1.0 (placeholder art)  
**Focus:** The pixel tiles for every terrain type, the overlay tiles, how maps are written, region looks, and how landscape map sizes fit on screens (the game is web and desktop first).  
**Status:** Tile sizes and rules are **[PROPOSED]** placeholder art. The terrain *rules* (move cost, bonuses) are unchanged from `Battle_System.md` §5.  
**Related:** `Character_Art.md` (sprites use the same 16 × 16 pixel scale), `Vertical_Slice_Plan.md` §2.6, `Campaign_Structure.md` §3.

---

## 1. Tile Spec

| Item | Value |
|---|---|
| Size | **16 × 16 pixels**, the same pixel scale as the character sprites |
| Edges | **Seamless.** No outline on a tile, so neighbors blend into one surface |
| Variants | **3 per terrain** (small differences in speckle or tree placement), picked per tile at random with a fixed seed so a map looks the same every time |
| Scale | **Whole numbers only** (1×, 2×, 3×), nearest-neighbor, never smoothed |
| Files | `assets/arts/terrain-art/tiles/<terrain>_<0-2>.png` (16 px) and `assets/arts/terrain-art/tiles/x4/<terrain>_<0-2>.png` (64 px preview) |

---

## 2. Terrain Tiles

The rules come from `Battle_System.md` §5.1. This table adds the art.

| Terrain | Move cost | Effect (from the Battle System) | Tile file prefix | Look |
|---|---|---|---|---|
| **Plain / Floor** | 1 | None | `plain_grass`, `plain_stone`, `plain_cave`, `plain_marble` | Region-dependent (§3) |
| **Road** | 1 | None | `road` | Packed dirt with pebbles |
| **Forest** | 2 | Attacks against a forest target from 2+ tiles receive −15% Accuracy | `forest` | Grass with one big tree or two small ones |
| **Rough** | 2 | DEF +10% | `rough` | Rocky brown ground with stones |
| **Shallow Water** | 2 | Evasion −5%; units ending a turn become **Wet** | `shallow_water` | Light blue with wave dashes |
| **Deep Water** | Impassable | | `deep_water` | Dark blue |
| **Ruins** | 2 | DEF +15%, Evasion +5% | `ruins` | Gray floor with broken blocks |
| **Fort / Gate** | 1 | DEF +20%; heals 10% max HP at turn start | `fort` | Sandy floor with a red banner on a pole |
| **Mountain** | Impassable | Visual barrier only; no combat bonus | Canvas silhouette over `wall` | Distinct peaked silhouette with a pale ridge; visually separate from flat walls |
| **Magma** | 3 | 10% max HP Fire damage at end of phase; Burn 30% (Fire units immune) | `magma` | Red-orange with bright lava spots |
| **Consecrated Ground** | 1 | Undead and Demon units take 5% max HP Holy damage at end of phase | `consecrated` | Pale gold with a small cross |
| **Wall / Cliff / Pillar** | Impassable | | `wall` | Dark stone brick |

**Readability rules**

- **Cover reads as cover.** Trees (Forest), blocks (Ruins), and the banner (Fort) are drawn clearly so players see where bonuses are.
- **Hazards read as hazards.** Magma is the brightest tile on any map. Impassable tiles (Deep Water, Wall, Mountain) are visually distinct and cannot be entered.
- **Never rely on color alone.** Each terrain has a different silhouette inside the tile (tree, stones, banner, cross, bricks).

---

## 3. Region Looks

The "Plain" tile changes by region, so the same map data looks right everywhere. Map files simply say "plain".

| Region | Plain / Floor tile | Typical terrain |
|---|---|---|
| Whispering Forest | `plain_grass` | Forest, Rough, Fort, Road |
| Sunken Dungeon | `plain_stone` | Shallow Water, Deep Water, Rough, Ruins |
| Ember Caverns | `plain_cave` | Rough, Magma, Fort |
| Fallen Citadel | `plain_marble` | Ruins, Consecrated Ground, Fort |

Roads and all other terrains look the same in every region.

---

## 4. Overlay Tiles

Semi-transparent 16 × 16 tiles drawn on top of terrain. Files are in `overlays/`.

| Overlay | File | Meaning |
|---|---|---|
| Movement range | `move.png` | Blue fill with a blue border |
| Attack range | `attack.png` | Red fill with a red border |
| Skill range or area | `skill.png` | Orange fill with an orange border |
| Heal or buff area | `heal.png` | Green fill with a green border |
| Deployment | `deploy.png` | Yellow fill (shown on `P` tiles before the battle) |
| Charge telegraph | `charge.png` | Orange diagonal hatch (marks tiles a charge spell will hit) |
| Fog | `fog.png` | Black at about 70% |
| Selected tile | `selected.png` | White outline |
| Danger tile | `danger.png` | Red outline (enemy attack range, a toggle) |

---

## 5. Writing a Map

A map is a grid of one-character codes (plus unit placements in data). This legend extends the Chapter 1 map in `Vertical_Slice_Plan.md`.

| Code | Terrain | | Code | Terrain |
|---|---|---|---|---|
| `.` | Plain (region tile) | | `w` | Shallow Water |
| `r` | Road | | `W` | Deep Water |
| `F` | Forest | | `u` | Ruins |
| `R` | Rough | | `f` | Fort / Gate |
| `m` | Magma | | `c` | Consecrated Ground |
| `#` | Wall / Cliff | | `P` | Deployment tile (plain plus the deployment overlay) |

`assets/arts/previews/Map_Mockup_Chapter1.png` is the original **Chapter 1** concept map (12 × 9), drawn with these tiles, the deployment overlay, a movement range, the four race sprites, and six enemy placeholders. The runtime Chapter 1 pilot has since been expanded to 24 × 12 while retaining the existing terrain set.

---

## 6. Map Sizes and Screens

The game is a **web game, desktop first**, so maps are **landscape** (width at least equal to height), written as **width × height**.

| Map size (W × H) | At 2× (32 px tiles) | At 3× (48 px tiles) |
|---|---|---|
| 12 × 9 (original concept map) | 384 × 288 | 576 × 432 |
| 14 × 10 | 448 × 320 | 672 × 480 |
| 16 × 11 | 512 × 352 | 768 × 528 |
| 18 × 12 | 576 × 384 | 864 × 576 |
| 20 × 14 | 640 × 448 | 960 × 672 |
| 22 × 15 (largest procedural maps) | 704 × 480 | 1056 × 720 |
| 24 × 12 (Chapter 1 pilot) | 768 × 384 | 1152 × 576 |

- **Desktop (primary):** 3× is the default. A typical browser window has room for an 18 × 12 map at 3× (864 × 576) with the side panels from `Vertical_Slice_Plan.md` §6. Maps that are larger than the window pan with the mouse or arrow keys and zoom between 1× and 3×.
- **Phones and tablets (secondary):** supported in **landscape**. 2× fits a 12 × 9 map on a small phone; larger maps pan and zoom with touch.
- **Size limits:** campaign maps are landscape. Procedural maps currently range from **16 × 11** to **22 × 15**; Chapter 1's **24 × 12** layout is a pilot width exception.
- The units on the map stay **16 × 16 sprites at the same scale as the tiles**, so one tile holds one unit.

---

## 7. Files

```
assets/arts/terrain-art/
  tiles/       14 terrains x 3 variants = 42 PNG files (16 x 16)
  tiles/x4/    the same 42 at 64 x 64 (preview)
  overlays/    move  attack  skill  heal  deploy  charge  fog  selected  danger  (16 x 16)
  previews/    Tileset_Sheet.png  Overlays_Sheet.png  Map_Mockup_Chapter1.png
```

The combined preview collection is in `assets/arts/previews/`.

---

## 8. Open Items

| Topic | Status |
|---|---|
| Edge pieces (shorelines, forest edges, path corners) for smoother borders | **[OPEN]** (later polish) |
| Animated tiles (water, magma) | **[OPEN]** |
| Hand-drawn replacement tiles | **[OPEN]** |
| Region-specific decoration (statues, crates, torches) | **[OPEN]** |

---

**End of Document**
