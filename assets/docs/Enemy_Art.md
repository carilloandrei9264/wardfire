# Enemy Art

**Version:** 1.0 (placeholder art)  
**Focus:** Pixel sprites for all 78 enemies (74 regular enemies plus the 4 bosses), built from a small set of reusable creature forms.  
**Status:** **[PROPOSED]** placeholder art. The approach (shared forms with recolors and variations) is the same one used for the race sprites in `Character_Art.md`.  
**Replaces:** the colored squares with letters in `Vertical_Slice_Plan.md` §2.3.  
**Related:** `NPC_System.md` (the enemy roster), `Character_Art.md`, `Terrain_Art.md`.

Asset paths are relative to `assets/arts/enemy-art/`: normal sprites under `sprites/`, 4× previews under `sprites/x4/`, and region sheets under `previews/`.

---

## 1. Approach

- There are **22 creature forms** (wolf, boar, slime, skeleton, golem, dragon, and so on). Each enemy is one form with its own **colors and small variations** (a weapon, armor, horns, a halo).
- This keeps the art consistent and small: 22 drawings cover 78 enemies. Related enemies look related, which also teaches players their families (for example, every skeleton is Undead).
- Enemy **tags** from `NPC_System.md` map naturally to forms: Beast (wolf, boar, bird, bat, stag), Undead (skeleton, ghoul, ghost), Construct (golem), Elemental (wisp, elemental), Dragon, Demon (imp), Slime, Plant (treant, mushroom), Humanoid.

---

## 2. Sprite Spec

| Item | Value |
|---|---|
| Format | PNG with a transparent background, 1-pixel dark outline (`#181820`) |
| Size by rank | **Normal and Elite: 16 × 16**. **Mini-boss: 20 × 20**. **Boss: 24 × 24** |
| Scale | Whole numbers only, nearest-neighbor, the same scale as tiles and player sprites |
| Anchor | Bottom center. Larger sprites rise above the tile and may overlap neighboring tiles slightly |
| Facing | Animals are drawn **facing right**; flip horizontally to face left. Humanoid and symmetric forms look the same either way |
| Files | `sprites/<enemy>.png` and `sprites/x4/<enemy>.png` (4× preview) |

### 2.1 Rank on the map

The sprite size already tells rank for minis and bosses. The game also draws:

| Rank | Base under the feet | Extra |
|---|---|---|
| **Normal** | Single red ring | None |
| **Elite** | **Double** red ring | None |
| **Mini-boss** | Thick **gold** ring | 20 px sprite |
| **Boss** | Thick gold ring | 24 px sprite and a small crown above the HP bar |

### 2.2 Animation

The same code-driven animation as players (`Character_Art.md` §2.2): a 1-pixel idle bob, a lunge to attack, a white flash when hit. Enemies that **revive** (Phoenix Fledgling, Cinder Phoenix, Undying Bone Knight) briefly show the fallen sprite at 40% before standing again.

### 2.3 Other layers (same as players)

HP bar, name label (optional), status dots, charge telegraph on tiles, and a faction base in **red** (`#D63A3A`).

---

## 3. Creature Forms

| Form | Look | Enemies using it |
|---|---|---|
| `bat` | Winged bat | 1 |
| `bird` | Winged creature (harpy, phoenix, griffon) | 6 |
| `boar` | Boar with bristles and tusks | 2 |
| `canine` | Wolf, side view (faces right) | 2 |
| `dragon` | Winged dragon, side view | 4 |
| `elemental` | Wisp with arms (elemental) | 4 |
| `ghost` | Ghost or wraith | 5 |
| `ghoul` | Hunched undead | 2 |
| `golem` | Blocky construct (sentry, lava, winged variants) | 10 |
| `humanoid` | Hooded person (bandit, deserter) | 3 |
| `imp` | Small horned demon | 3 |
| `lizard` | Upright lizard (kobold, lurker, basilisk) | 3 |
| `mushroom` | Mushroom creature | 1 |
| `ogre` | Large brute with a club | 2 |
| `reaper` | Cloaked reaper with a scythe | 1 |
| `robed` | Hooded robe (priest, siren, acolyte, seraph) | 7 |
| `skeleton` | Skeleton (armor, bow, sword, crown variants) | 8 |
| `slime` | Dome slime | 3 |
| `spider` | Eight-legged spider | 2 |
| `stag` | Antlered deer | 1 |
| `treant` | Walking tree | 4 |
| `wisp` | Teardrop flame or spirit | 4 |

---

## 4. All Enemies

Every enemy in `NPC_System.md` §7 and §8. "Variations" are small changes applied to the form (a weapon, armor, wings, a halo, horns).

### Whispering Forest

| Enemy | Rank | Form | Size | Main color | Variations | File |
|---|---|---|---|---|---|---|
| **Forest Wolf** | Normal | `canine` | 16 px | `#8A8F98` | — | `sprites/forest_wolf.png` |
| **Wild Boar** | Normal | `boar` | 16 px | `#8B5A2B` | — | `sprites/wild_boar.png` |
| **Harpy** | Normal | `bird` | 16 px | `#C9A06A` | — | `sprites/harpy.png` |
| **Giant Spider** | Normal | `spider` | 16 px | `#3B2F2F` | — | `sprites/giant_spider.png` |
| **Mossling** | Normal | `treant` | 16 px | `#6B4A2B` | small | `sprites/mossling.png` |
| **Spore Shroom** | Normal | `mushroom` | 16 px | `#C0392B` | — | `sprites/spore_shroom.png` |
| **Green Slime** | Normal | `slime` | 16 px | `#7CCB4C` | — | `sprites/green_slime.png` |
| **Forest Bandit** | Normal | `humanoid` | 16 px | `#7A5A3A` | sword, mask | `sprites/forest_bandit.png` |
| **Bandit Archer** | Normal | `humanoid` | 16 px | `#4F6B3A` | bow, mask | `sprites/bandit_archer.png` |
| **Dire Wolf Alpha** | Elite | `canine` | 16 px | `#4A4F57` | scar | `sprites/dire_wolf_alpha.png` |
| **Great Boar** | Elite | `boar` | 16 px | `#5A2E18` | — | `sprites/great_boar.png` |
| **Stag Guardian** | Elite | `stag` | 16 px | `#A0764A` | glow | `sprites/stag_guardian.png` |
| **Forest Ogre** | Elite | `ogre` | 16 px | `#8A9A5B` | club | `sprites/forest_ogre.png` |
| **Matron Spider** | Elite | `spider` | 16 px | `#5A2A6A` | — | `sprites/matron_spider.png` |
| **Treant Sapling** | Elite | `treant` | 16 px | `#6B4423` | — | `sprites/treant_sapling.png` |
| **Bloom Sprite** | Elite | `wisp` | 16 px | `#7CCB2C` | — | `sprites/bloom_sprite.png` |
| **Gale Wisp** | Elite | `wisp` | 16 px | `#5CC8C0` | — | `sprites/gale_wisp.png` |
| **Thornheart Guardian** | Mini-boss | `treant` | 20 px | `#4A3A2A` | thorns | `sprites/thornheart_guardian.png` |
| **Gale Harpy Queen** | Mini-boss | `bird` | 20 px | `#3AA6A0` | crest | `sprites/gale_harpy_queen.png` |
| **Elder Treant** | Boss | `treant` | 24 px | `#5A3A1F` | face, moss | `sprites/elder_treant.png` |

### Sunken Dungeon

| Enemy | Rank | Form | Size | Main color | Variations | File |
|---|---|---|---|---|---|---|
| **Skeleton Soldier** | Normal | `skeleton` | 16 px | `#E8E4D0` | sword | `sprites/skeleton_soldier.png` |
| **Skeleton Archer** | Normal | `skeleton` | 16 px | `#E8E4D0` | bow | `sprites/skeleton_archer.png` |
| **Drowned Ghoul** | Normal | `ghoul` | 16 px | `#5E8F8A` | — | `sprites/drowned_ghoul.png` |
| **Cave Bat** | Normal | `bat` | 16 px | `#4A3A5A` | — | `sprites/cave_bat.png` |
| **Sewer Slime** | Normal | `slime` | 16 px | `#5FA89A` | — | `sprites/sewer_slime.png` |
| **Stone Guardian** | Normal | `golem` | 16 px | `#8A8F98` | — | `sprites/stone_guardian.png` |
| **Clockwork Sentry** | Normal | `golem` | 16 px | `#B58E52` | sentry | `sprites/clockwork_sentry.png` |
| **Cultist Acolyte** | Normal | `robed` | 16 px | `#7A2A4A` | staff | `sprites/cultist_acolyte.png` |
| **Water Lurker** | Normal | `lizard` | 16 px | `#3E7FBF` | — | `sprites/water_lurker.png` |
| **Bone Knight** | Elite | `skeleton` | 16 px | `#E8E4D0` | armor, sword | `sprites/bone_knight.png` |
| **Mythril Golem** | Elite | `golem` | 16 px | `#7FB6D9` | — | `sprites/mythril_golem.png` |
| **Siren** | Elite | `robed` | 16 px | `#2AA6B0` | hair | `sprites/siren.png` |
| **Drowned Priest** | Elite | `robed` | 16 px | `#3B5E6A` | book, ragged | `sprites/drowned_priest.png` |
| **Tide Elemental** | Elite | `elemental` | 16 px | `#2D7FDB` | — | `sprites/tide_elemental.png` |
| **Frost Wisp** | Elite | `wisp` | 16 px | `#7FE0F0` | — | `sprites/frost_wisp.png` |
| **Stone Colossus** | Mini-boss | `golem` | 20 px | `#7B6B4F` | moss | `sprites/stone_colossus.png` |
| **Tidal Basilisk** | Mini-boss | `lizard` | 20 px | `#3E7F6B` | basilisk | `sprites/tidal_basilisk.png` |
| **Tide Wraith** | Mini-boss | `ghost` | 20 px | `#5AA0D0` | — | `sprites/tide_wraith.png` |
| **Rime Guardian** | Mini-boss | `golem` | 20 px | `#BFEFFF` | — | `sprites/rime_guardian.png` |
| **The Warden** | Boss | `golem` | 24 px | `#4A5060` | warden | `sprites/the_warden.png` |

### Ember Caverns

| Enemy | Rank | Form | Size | Main color | Variations | File |
|---|---|---|---|---|---|---|
| **Cinder Imp** | Normal | `imp` | 16 px | `#D9441A` | — | `sprites/cinder_imp.png` |
| **Magma Slime** | Normal | `slime` | 16 px | `#E8641A` | — | `sprites/magma_slime.png` |
| **Cave Troll** | Normal | `ogre` | 16 px | `#7A8A6A` | club | `sprites/cave_troll.png` |
| **Cinder Harpy** | Normal | `bird` | 16 px | `#C8481A` | — | `sprites/cinder_harpy.png` |
| **Dwarven Deserter** | Normal | `humanoid` | 16 px | `#6B5A4A` | pick, beard | `sprites/dwarven_deserter.png` |
| **Iron Golem** | Normal | `golem` | 16 px | `#5A5F68` | — | `sprites/iron_golem.png` |
| **Kobold Slinger** | Normal | `lizard` | 16 px | `#B5651D` | sling | `sprites/kobold_slinger.png` |
| **Wyrmling** | Normal | `dragon` | 16 px | `#B03A2E` | — | `sprites/wyrmling.png` |
| **Drake** | Elite | `dragon` | 16 px | `#8E2A22` | big | `sprites/drake.png` |
| **Flame Elemental** | Elite | `elemental` | 16 px | `#FF6A1A` | — | `sprites/flame_elemental.png` |
| **Stone Elemental** | Elite | `elemental` | 16 px | `#8C7B65` | — | `sprites/stone_elemental.png` |
| **Phoenix Fledgling** | Elite | `bird` | 16 px | `#FF8A2A` | fire | `sprites/phoenix_fledgling.png` |
| **Cinder Golem** | Mini-boss | `golem` | 20 px | `#4A3028` | lava | `sprites/cinder_golem.png` |
| **Inferno Elemental** | Mini-boss | `elemental` | 20 px | `#FF4A1A` | — | `sprites/inferno_elemental.png` |
| **Cinder Phoenix** | Mini-boss | `bird` | 20 px | `#E83A1A` | fire, crest | `sprites/cinder_phoenix.png` |
| **Ashwing Griffon** | Mini-boss | `bird` | 20 px | `#C9A66B` | griffon | `sprites/ashwing_griffon.png` |
| **Drake Matriarch** | Mini-boss | `dragon` | 20 px | `#5A1E1E` | big | `sprites/drake_matriarch.png` |
| **Infernal Wyrm** | Boss | `dragon` | 24 px | `#7A1E14` | big, fire | `sprites/infernal_wyrm.png` |

### Fallen Citadel

| Enemy | Rank | Form | Size | Main color | Variations | File |
|---|---|---|---|---|---|---|
| **Hollow Soldier** | Normal | `skeleton` | 16 px | `#C9C2D8` | sword, hollow | `sprites/hollow_soldier.png` |
| **Hollow Archer** | Normal | `skeleton` | 16 px | `#C9C2D8` | bow, hollow | `sprites/hollow_archer.png` |
| **Wailing Spirit** | Normal | `ghost` | 16 px | `#B8C4E8` | — | `sprites/wailing_spirit.png` |
| **Dark Acolyte** | Normal | `robed` | 16 px | `#3A2A4A` | staff | `sprites/dark_acolyte.png` |
| **Gargoyle** | Normal | `golem` | 16 px | `#6A6E78` | wings | `sprites/gargoyle.png` |
| **Lesser Imp** | Normal | `imp` | 16 px | `#6A3A8A` | — | `sprites/lesser_imp.png` |
| **Night Shade** | Normal | `ghost` | 16 px | `#2A2A3A` | shade | `sprites/night_shade.png` |
| **Lost Chorister** | Normal | `robed` | 16 px | `#E8E0D0` | halo, book | `sprites/lost_chorister.png` |
| **Ghoul** | Normal | `ghoul` | 16 px | `#8A8F78` | — | `sprites/ghoul.png` |
| **Hollow Knight** | Elite | `skeleton` | 16 px | `#C9C2D8` | armor, sword, hollow | `sprites/hollow_knight.png` |
| **Seraph Sentinel** | Elite | `golem` | 16 px | `#E8DDA8` | wings, halo | `sprites/seraph_sentinel.png` |
| **Voidling** | Elite | `imp` | 16 px | `#3A1A5A` | big | `sprites/voidling.png` |
| **Storm Wisp** | Elite | `wisp` | 16 px | `#F2D01F` | — | `sprites/storm_wisp.png` |
| **Frostbound Knight** | Elite | `skeleton` | 16 px | `#CFEFF8` | armor, sword, ice | `sprites/frostbound_knight.png` |
| **Stormbound Revenant** | Mini-boss | `ghost` | 20 px | `#6A7AB0` | armor | `sprites/stormbound_revenant.png` |
| **Fallen Seraph** | Mini-boss | `robed` | 20 px | `#3A2A4A` | wings, halo | `sprites/fallen_seraph.png` |
| **Voidcaller** | Mini-boss | `robed` | 20 px | `#5A1A6A` | horns, staff | `sprites/voidcaller.png` |
| **Soul Reaper** | Mini-boss | `reaper` | 20 px | `#2A2A3A` | — | `sprites/soul_reaper.png` |
| **Chronicler Wraith** | Mini-boss | `ghost` | 20 px | `#7A5A9A` | book | `sprites/chronicler_wraith.png` |
| **The Hollow King** | Boss | `skeleton` | 24 px | `#C9C2D8` | king, hollow | `sprites/the_hollow_king.png` |

---

## 5. Files

```
assets/arts/enemy-art/
  sprites/    78 PNG files (16, 20, or 24 px)
  sprites/x4/ the same 78 at 4x (preview)
  previews/   Forest_Enemies.png  Dungeon_Enemies.png  Caverns_Enemies.png  Citadel_Enemies.png
```

---

## 6. Open Items

| Topic | Status |
|---|---|
| Hand-drawn replacements, especially for the 4 bosses | **[OPEN]** |
| Multi-tile boss footprints | **[OPEN]** |
| Variations for the same enemy at different levels (for example a tougher color) | **[OPEN]** |
| Death and spawn effects | **[OPEN]** (animation pass) |
| Four-direction sprites and walk frames | **[OPEN]** (later) |

---

**End of Document**
