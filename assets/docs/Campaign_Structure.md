# Campaign Structure

**Version:** 1.0 (draft)  
**Focus:** The shape of the whole game: acts and chapters, the fixed world map, city services, wilderness locations, the two route splits, every story battle with its objective and map, side missions, recruit timeline, Guild Rank pacing, and a working story spine.
**Status:** Structure is **[PROPOSED]** for approval. Names are working titles. All levels, rewards, and pacing match the existing systems.  
**Implementation status (2026-12-16):** The playable prototype includes a fixed eight-location route, city/wilderness location menus, region-based chapter and side-mission lists, city services, a limited Field Camp view, and custom Guild leader creation. The leader starts with four companions; later campaign and Adventure Guild recruits are procedurally generated from the documented race/class/subclass/trait pools. Chapters 9–32 and side missions use procedural battle prototypes with larger map bands and increased enemy counts; late campaign maps and exact enemy ability sets remain provisional until playtested.
**Location design status:** The location and hub loop in §4 is implemented with prototype balance defaults. Recruitment cost and event/recruit rates remain subject to playtesting.
**Depends on:** `Battle_System.md`, `NPC_System.md`, `Guild_System.md`, `Stat_System.md`, `Economy_System.md`.

---

## 1. Design Rules

1. **Four acts, one per region.** Each act has **8 story chapters** (7 regular maps plus a boss), matching the legacy "6–10 chapters per location".
2. **One chapter, one battle map.** Boss and story maps are hand-authored.
3. **The route split is a real choice, but small.** It changes the middle of Acts III and IV (maps, one recruit, one mini-boss set), never the boss or the story's end.
4. **Fixed levels, no scaling.** Each chapter has a fixed enemy level. Players who prepare (crafting, dispatches, side missions) are stronger; those who skip are weaker. No hidden rubber-banding.
5. **Every chapter teaches or tests one thing.** New mechanics appear one at a time in Act I.
6. **Enemy count = squad size + 2** for standard battles (`Guild_System.md` §3.2). Tables below list enemy *types*, not counts.

---

## 2. Overview

| Act | Region | Story chapters | Enemy levels | Boss | Boss level | Battle reward (G) |
|---|---|---|---|---|---|---|
| **I** | Whispering Forest | 1–8 | 1–6 (boss 8) | Elder Treant | 8 | 250 |
| **II** | Sunken Dungeon | 9–16 | 8–11 (boss 14) | The Warden | 14 | 450 |
| **III** | Ember Caverns | 17–24 | 14–17 (boss 20) | Infernal Wyrm | 20 | 700 |
| **IV** | Fallen Citadel | 25–32 | 20–23 (boss 25) | The Hollow King | 25 | 1,000 |

- **Story battles:** 32. **Side missions:** 19. **Echo missions** (bonus, §7): up to 4.
- **Estimated length:** about 51 battles at roughly 18 minutes each, plus camp and story scenes, so **25 to 30 hours** for one playthrough.
- **Level cap 25** is reached near the end of Act IV (`Stat_System.md` §6).
- Elites are **+1 level** and mini-bosses **+2 levels** above the chapter level.

---

## 3. Chapter Flow

Every chapter follows the same loop:

1. **World map:** travel along its authored routes to an unlocked city, story battle, wilderness location, or mission.
2. **City stop (optional):** choose from the services available in that city, including the Adventure Guild, the player's Guild Hall, local shops, and an event when one is present.
3. **Mission selection:** accept an Adventure Guild contract or select an unlocked story/side-mission node. Contracts and dispatch assignments are separate systems (`Guild_System.md`).
4. **Preparation:** use the Guild Hall when in a city. At a wilderness location, use the limited Field Camp with the expedition party and assigned support members.
5. **Opening scene and deployment:** play the short story beat (skippable), place units, then fight (`Battle_System.md`).
6. **Victory:** receive rewards, drops, Reputation, and morale. Dispatch timers drop by 1.
7. **Closing scene:** resolve story beats, recruit joins, and unlocks; return to the relevant world-map location.

### Chapter types

| Type | Share | Notes |
|---|---|---|
| **Rout** | About 35% | Defeat all enemies |
| **Defeat Boss** | About 30% | Boss and mini-boss maps |
| **Seize** | About 15% | Reach a marked tile |
| **Survive** | About 20% | 8 to 10 turns, with waves |

### Map rules

- **Size:** authored early maps retain their listed dimensions, with Chapter 1 at 24×12. Procedural maps scale from 16×11 in early content to 22×15 in the final campaign band. Generated rout maps place 8–10 enemies; other objectives place 5 enemies, or 5 plus the boss. Maps are landscape (width × height) and deployment space scales with the map.
- **Deployment zone:** a block of at least **squad size + 4** tiles on the player's edge. Boss maps give a zone of 16 tiles. A **Tactician** adds 2 tiles.
- **Turn limits:** Seize maps allow 15 turns. Survive maps use their listed turn count. Rout and Defeat Boss maps have no limit.
- **Fog of war:** used on marked maps (about 1 in 4 battles). Units see 5 tiles. Recon lifts it.
- **Ambush starts** (Enemy Phase first): marked maps only; Recon warns the player.

---

## 4. World Map

The world map is a fixed, authored map of named cities and wilderness places connected by set routes. The player chooses where to travel but does not place, move, or connect map locations. Chapter and mission nodes sit within this geography; cities are hubs with services, not interchangeable battle nodes.

| Node | Meaning |
|---|---|
| **City** | A named settlement with a location menu. Its available services include the Adventure Guild, the player's Guild Hall, local shops, and an occasional event (`Guild_System.md` §2, §9) |
| **Wilderness** | A named wild place, such as Whispering Forest. Holds story/side encounters and can offer a Field Camp between battles |
| **Story battle** | The next chapter, in order |
| **Side mission** | Optional battle. Unlocks after the chapter listed in §6; may be offered through an Adventure Guild contract |
| **Echo mission** | A repeatable mini-boss fight from the route the player did not take (§7) |
| **Event** | A temporary city activity when one is available; event selection and frequency are **[OPEN]** |

The map uses fixed roads and connections: a **single route** runs through Acts I and II, then opens into Ember Caverns. **Chapter 18** is a fork with two paths; the paths rejoin at chapter 22. The same happens in the Fallen Citadel at **chapter 26**, rejoining at chapter 30. City and wilderness locations are positioned as part of the authored map; their locations are not player-placed.

The current prototype's fixed route is **Hollow Brook → Whispering Forest → Tidewatch Harbor → Sunken Dungeon → Emberhold Outpost → Ember Caverns → Dawnrest Chapel → Fallen Citadel**. The map contains four cities and four wilderness locations. Later regions unlock after chapters 8, 16, and 24; travel is limited to connected, unlocked locations.

Selecting a city opens its location menu rather than immediately starting a battle. The baseline service categories are the Adventure Guild (missions, occasional recruits, and its guild shop), the player's Guild Hall, local shops, and a special event when available. Exact service availability by city is a content decision.

The Guild Hall is a service inside a city, not a separate always-available world-map node. It provides full roster and shared-inventory management, consumable transfers, crafting, and dispatches. Consumables must be packed from Guild storage into carried supplies before battle. A Field Camp is available at wilderness locations outside active battles and only exposes the expedition party, its two assigned support members, and carried supplies; it does not provide access to the full Guild Hall roster or shared storage.

Adventure Guild recruitment candidates and city events refresh after completed battles: the prototype uses a 10% recruit chance and 20% event chance. Festival events restore 5 morale; traveling merchants offer one discounted consumable. Candidate recruitment costs 100 gold as a provisional prototype default.

---

## 5. Route Splits

### 5.1 Route Split 1: Ember Caverns (Chapter 18)

At the end of **The Fork** the player chooses.

| | **Hidden Trail** | **Main Pass** |
|---|---|---|
| **Feel** | Stealth. Fog and ambush starts | Open assault. Larger maps |
| **Chapters 19–21** | Smoke and Shadow (Survive), The Ashen Hollow (Seize), Sable’s Gambit (Defeat Boss) | The Broken Gate (Rout), Ulrik’s Last Stand (Survive), The Cinder Golem (Defeat Boss) |
| **Recruit** | **Sable** (Rogue) | **Ulrik** (Knight) |
| **Mini-bosses** | Ashwing Griffon, Cinder Phoenix | Cinder Golem |
| **Rewards** | 2 Curios; Griffon Feather and Tempest Core; Phoenix Plume | Adamantite Ore, Aether Shard, Titan Bone, Gaia Core |
| **Difficulty** | Lower enemy density, but fog and ambush | Higher density; fewer surprises |

### 5.2 Route Split 2: Fallen Citadel (Chapter 26)

| | **Forgotten Stair** | **Front Gate** |
|---|---|---|
| **Feel** | Crypts. Fog, Silence, Shock | Siege. Large Rout, Holy and Dark casters |
| **Chapters 27–29** | Down the Forgotten Stair (Survive), The Sunken Cellar (Seize), The Revenant’s Crypt (Defeat Boss) | The Siege of Dawnrest (Rout), The Old Estate (Defeat Boss), The Fallen Seraph (Defeat Boss) |
| **Recruit** | **Mordecai** (Necromancer) | **Drogan** (Berserker) |
| **Mini-bosses** | Chronicler Wraith, Stormbound Revenant | Voidcaller, Fallen Seraph |
| **Rewards** | 2 Curios; Ancient Vellum, Starlit Ink, Starstone; Thunder Core | Void Shard, Demon Horn, Angel Feather |

### 5.3 Rules

- Both routes **end at the same boss** and have the **same chapter count**, so XP, Rep, and gold stay balanced.
- The choice is **final for that playthrough**. The recruit from the other route is not available (a New Game+ option is **[OPEN]**).
- **Echo missions** let the player re-fight the other route's mini-bosses for materials after clearing the region, so no crafting path is locked out (§7).
- Both choices are reflected in the epilogue.

---

## 6. Chapter Lists

The columns: **Lv** is the enemy level of regular units; elites are +1 and mini-bosses +2. **Map** is the grid size. Enemy types are listed; counts follow the squad size rule.

### Act I: Whispering Forest

| Ch | Title | Lv | Objective | Map | Terrain | Enemies | Joins / rewards | Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | **A Quiet Road** | 1 | Rout | 24×12 pilot | Plain, Forest, Rough, Fort, Wall | Forest Wolf, Wild Boar, Green Slime | Custom leader and four starter companions begin together | Teaches: move, attack, Guard, forest cover |
| 2 | **Wolves at Hollow Brook** | 2 | Rout | 13×10 | Plain, Forest | Forest Wolf, Forest Bandit, Harpy | Starter party story chapter | Teaches: ranged attacks, facing, flank, follow-ups |
| 3 | **The Blighted Grove** | 3 | Seize | 14×10 | Forest, Rough | Mossling, Spore Shroom, Giant Spider; elite: Treant Sapling | Starter party story chapter | Teaches: healing, statuses (Poison), first elite |
| 4 | **Poachers’ Camp** | 3 | Rout | 14×10 | Plain, Forest, Fort | Forest Bandit, Bandit Archer; elite: Forest Ogre | Unlocks side mission: The Poacher’s Trail | Teaches: skills and cooldowns, Fort tiles, DEF debuffs |
| 5 | **Queen of the Gale** | 4 | Defeat Boss | 14×10 | Plain, Rough | Harpy, Forest Wolf; mini-boss: Gale Harpy Queen | Mini-boss drops (T3) | Teaches: mini-boss rules, ranged enemies, hard-disable resistance |
| 6 | **Roots in the Dark** | 5 | Survive 8 turns | 12×12 | Forest, fog | Giant Spider, Green Slime; elite: Matron Spider | Ambush start (Enemy Phase first) | Teaches: fog of war, Survive, ambush starts |
| 7 | **The Thornheart** | 6 | Defeat Boss | 16×11 | Forest, Rough | Mossling, Spore Shroom; elites: Bloom Sprite, Gale Wisp; mini-boss: Thornheart Guardian | Rank 2 expected around here. Mini-boss drops (Verdant Core, Elder Leaf) | Teaches: elemental weakness (Fire), enemy healers |
| 8 | **The Elder Treant** | 8 | Defeat Boss | 18×13 | Forest, Rough | Elder Treant + Mosslings (boss, see NPC System) | A generated recruit joins afterward. First-clear boss drops | Boss: summons, Regen vs Burn |

### M3 prototype map details (provisional)

The following are playable test layouts, not locked campaign canon. Coordinates are zero-based `(x, y)`, with `(0, 0)` at the top-left. Revisit exact layouts, enemy placements, and wave difficulty after playtesting.

- **Chapter 3 — The Blighted Grove:** goal tile `(12, 0)`; 15-turn limit; six starting enemies (two Mosslings, two Spore Shrooms, one Giant Spider, and one elite Treant Sapling).
- **Chapter 6 — Roots in the Dark:** 12×12 map, five-tile Manhattan vision, and an opening Enemy Phase before the first Player Phase. Survive through turn 8. Two reinforcements arrive at the start of Enemy Phase on turn 3 and two on turn 5: each wave has Green Slime and Giant Spider; turn 5 replaces one Spider with an elite Matron Spider.
- **Chapter 7 — The Thornheart:** six starting enemies; victory requires defeating the mini-boss Thornheart Guardian, not routing all enemies. Thornheart Guardian is weak to Fire.
- **M3 Mechanics Lab:** test-only scenario, outside the campaign. Level-25 Tobias has Inferno Cataclysm and all seven Spirit Pacts so their behavior can be tried without changing campaign unlocks.

### M5 prototype map details (provisional)

- **Chapter 8 — The Elder Treant:** 18×13 forest map, level 8, and a Defeat Boss objective targeting the Elder Treant. The boss uses its documented level-8 stats and Fire weakness, remains inactive until a player is within six tiles or turn 3, and summons two Mosslings on turns 3 and 6.
- Below 50% HP, the boss unlocks Ancient Bloom (5% Regen) and Thorn Barrage. Burn suppresses Regen while it is active.

### Act II: Sunken Dungeon

| Ch | Title | Lv | Objective | Map | Terrain | Enemies | Joins / rewards | Notes |
|---|---|---|---|---|---|---|---|---|
| 9 | **The Drowned Gate** | 8 | Seize | 14×10 | Shallow Water, Rough | Skeleton Soldier, Skeleton Archer, Water Lurker | A generated recruit joins | Teaches: Wet, shallow water, Lightning combos |
| 10 | **Tidewatch Harbor** | 9 | Rout | 16×11 | Shallow Water, Plain, Ruins | Drowned Ghoul, Water Lurker, Cultist Acolyte; elite: Siren | A generated recruit joins. Unlocks side mission: The Drowned Lighthouse | Teaches: Sleep, hard-disable decay, cover |
| 11 | **Whispers in the Water** | 9 | Defeat Boss | 14×12 | Shallow Water, Deep Water | Water Lurker, Drowned Ghoul; mini-boss: Tidal Basilisk | Unlocks side mission: A Hand of Cards. Mini-boss drops | Teaches: gaze Stun, positioning around deep water |
| 12 | **The Cultist Cellars** | 10 | Rout | 14×10 | Ruins, Rough, fog | Cultist Acolyte, Skeleton Soldier, Cave Bat; elite: Drowned Priest | A generated recruit joins | Teaches: killing healers first, Silence |
| 13 | **The Colossus Hall** | 10 | Defeat Boss | 16×11 | Rough, Ruins, Fort | Stone Guardian, Clockwork Sentry; elite: Mythril Golem; mini-boss: Stone Colossus | Mini-boss drops (Titan Bone, Gaia Core) | Teaches: tanks, DEF debuffs, Lightning weakness |
| 14 | **Flooded Corridors** | 11 | Survive 10 turns | 14×12 | Shallow Water, fog | Water Lurker, Sewer Slime; elite: Tide Elemental; mini-boss Tide Wraith arrives on turn 6 | Mini-boss drops (Ocean Core) | Teaches: waves, holding terrain |
| 15 | **The Frozen Vault** | 11 | Defeat Boss | 16×11 | Rough, Ruins | Skeleton Archer, Stone Guardian; elite: Frost Wisp; mini-boss: Rime Guardian | Mini-boss drops (Glacier Core, Titan Bone) | Teaches: Chill and Freeze, ranged pressure |
| 16 | **The Warden** | 14 | Defeat Boss | 18×13 | Ruins, Fort | The Warden + Clockwork Sentries (boss, see NPC System) | A generated recruit joins afterward. First-clear boss drops | Boss: telegraphed Charge |

### Act III: Ember Caverns

| Ch | Title | Lv | Objective | Map | Terrain | Enemies | Joins / rewards | Notes |
|---|---|---|---|---|---|---|---|---|
| 17 | **Embers Below** | 14 | Rout | 15×11 | Rough, Magma | Cinder Imp, Magma Slime, Kobold Slinger, Cave Troll | A generated recruit joins | Teaches: Magma tiles, Burn |
| 18 | **The Fork** | 15 | Seize | 14×10 | Rough, Fort | Dwarven Deserter, Iron Golem, Cinder Harpy; elite: Flame Elemental | **Route Split 1.** Unlocks side mission: The Storm Archive | Promotion level reached around here |
| 19 | **Smoke and Shadow (Hidden Trail)** | 15 | Survive 8 turns | 12×12 | Rough, Magma, fog | Kobold Slinger, Cinder Imp, Cinder Harpy | Ambush start | Stealth route: fog and ambush |
| 20 | **The Ashen Hollow (Hidden Trail)** | 16 | Seize | 14×12 | Magma, Rough, fog | Wyrmling; elite: Stone Elemental; mini-boss: Ashwing Griffon | **A generated recruit joins on this route.** Mini-boss drops (Griffon Feather, Tempest Core) | Fog and a mini-boss |
| 21 | **Sable’s Gambit (Hidden Trail)** | 16 | Defeat Boss | 14×10 | Magma, Fort | Cinder Harpy; elite: Phoenix Fledgling; mini-boss: Cinder Phoenix | Mini-boss drops (Phoenix Plume). 2 Curios | Revive and Burn aura |
| 19 | **The Broken Gate (Main Pass)** | 15 | Rout | 18×12 | Rough, Fort | Dwarven Deserter, Iron Golem, Cave Troll; elite: Drake | Large map | Open assault route |
| 20 | **Ulrik’s Last Stand (Main Pass)** | 16 | Survive 8 turns | 14×12 | Fort, Rough | Wyrmling, Cave Troll, Kobold Slinger; elite: Flame Elemental | **A generated recruit joins on this route** after the battle | Waves and hold-the-line |
| 21 | **The Cinder Golem (Main Pass)** | 16 | Defeat Boss | 16×11 | Magma, Rough | Iron Golem; elite: Stone Elemental; mini-boss: Cinder Golem | Mini-boss drops (Titan Bone, Gaia Core, Aether Shard, Adamantite Ore) | Heavy tank mini-boss |
| 22 | **Molten Halls** | 17 | Defeat Boss | 16×12 | Magma, Rough | Cinder Imp, Magma Slime; elite: Drake; mini-boss: Inferno Elemental | Mini-boss drops (Inferno Core, Ruby) | Magma and elemental caster |
| 23 | **The Drake’s Roost** | 17 | Defeat Boss | 16×12 | Rough, Magma | Wyrmling; elite: Drake, Phoenix Fledgling; mini-boss: Drake Matriarch | Mini-boss drops (Dragon materials) | Dragon fight, Ice and Water weakness |
| 24 | **The Infernal Wyrm** | 20 | Defeat Boss | 20×14 | Rough, Magma | Infernal Wyrm + Cinder Imps (boss, see NPC System) | First-clear boss drops | Boss: range, telegraphed blast |

### Act IV: Fallen Citadel

| Ch | Title | Lv | Objective | Map | Terrain | Enemies | Joins / rewards | Notes |
|---|---|---|---|---|---|---|---|---|
| 25 | **The Hollow Road** | 20 | Rout | 16×11 | Plain, Ruins, Consecrated Ground | Hollow Soldier, Hollow Archer, Wailing Spirit, Ghoul | A generated recruit joins | Teaches: Consecrated Ground, Holy vs Undead |
| 26 | **The Fork** | 21 | Seize | 15×11 | Ruins, Fort | Gargoyle, Lost Chorister, Night Shade; elite: Hollow Knight | **Route Split 2.** A generated recruit joins | Choose Forgotten Stair or Front Gate |
| 27 | **Down the Forgotten Stair (Forgotten Stair)** | 21 | Survive 8 turns | 12×12 | Ruins, fog | Wailing Spirit, Night Shade, Hollow Archer | Ambush start | Stealth route: crypts and fog |
| 28 | **The Sunken Cellar (Forgotten Stair)** | 22 | Seize | 14×12 | Ruins, Consecrated Ground, fog | Ghoul, Lesser Imp; mini-boss: Chronicler Wraith | **A generated recruit joins on this route.** Mini-boss drops (Ancient Vellum, Starlit Ink, Starstone). 2 Curios | Fog and Silence |
| 29 | **The Revenant’s Crypt (Forgotten Stair)** | 22 | Defeat Boss | 14×12 | Ruins, fog | Hollow Soldier; elites: Storm Wisp, Frostbound Knight; mini-boss: Stormbound Revenant | Mini-boss drops (Thunder Core, Soul Shard) | Shock, Chill, and chains |
| 27 | **The Siege of Dawnrest (Front Gate)** | 21 | Rout | 18×12 | Plain, Fort, Consecrated Ground | Hollow Soldier, Gargoyle, Hollow Archer; elite: Seraph Sentinel | Large map | Open assault route |
| 28 | **The Old Estate (Front Gate)** | 22 | Defeat Boss | 15×12 | Ruins, Fort | Dark Acolyte, Lesser Imp; mini-boss: Voidcaller | **A generated recruit joins on this route.** Mini-boss drops (Void Shard, Demon Horn) | Summons and Dread Aura |
| 29 | **The Fallen Seraph (Front Gate)** | 22 | Defeat Boss | 16×12 | Consecrated Ground, Ruins | Lost Chorister; elite: Seraph Sentinel; mini-boss: Fallen Seraph | Mini-boss drops (Angel Feather, Void Shard) | Holy and Dark support enemy |
| 30 | **The Throne Approach** | 23 | Survive 10 turns | 14×14 | Ruins, Consecrated Ground | Waves of Hollow and Demon enemies; mini-boss Soul Reaper arrives on turn 6 | A generated recruit joins. Mini-boss drops (Soul Shard, Shadow Silk) | Waves and an execution-style mini-boss |
| 31 | **The Last Court** | 23 | Rout | 16×12 | Ruins | Hollow Knights, Voidling, Hollow Soldier; elites throughout | A generated recruit joins before the battle | Elite-heavy final approach |
| 32 | **The Hollow King** | 25 | Defeat Boss | 20×14 | Ruins, Consecrated Ground | The Hollow King + Hollow Knights (boss, see NPC System) | Final boss drops. Epilogue | Boss: three phases, Final Judgment |

### Side missions

Optional battles. They are unlocked by the chapter listed. Levels are one below the region's mid story level.

| Mission | Region | Unlocks after | Lv | Objective | Reward |
|---|---|---|---|---|---|
| **Singed Eyebrows** | Whispering Forest | Ch 3 | 3 | Rout | Existing starter member is already with the guild |
| **The Poacher’s Trail** | Whispering Forest | Ch 4 | 4 | Seize | A generated recruit joins |
| **The Sword in the Roots** | Whispering Forest | Ch 8 | 5 | Defeat Boss | Unique: Excalibur |
| **Starwatcher’s Peak** | Whispering Forest | Ch 8 | 5 | Survive 8 turns | Unique: Sagittarius |
| **The Drowned Lighthouse** | Sunken Dungeon | Ch 10 | 9 | Seize | A generated recruit joins |
| **A Hand of Cards** | Sunken Dungeon | Ch 11 | 10 | Rout | A generated recruit joins |
| **The Drowned Armory** | Sunken Dungeon | Ch 13 | 11 | Defeat Boss | Unique: Labrys of Ruin |
| **The Black Market** | Sunken Dungeon | Ch 14 | 11 | Rout | Unique: Nightfall Edge |
| **The Sunken Library** | Sunken Dungeon | Ch 16 | 12 | Defeat Boss | Unique: Liber Mortis |
| **The Storm Archive** | Ember Caverns | Ch 18 | 16 | Seize | A generated recruit joins |
| **The Mountain Kitchen** | Ember Caverns | Ch 19 | 16 | Rout | A generated recruit joins |
| **The Mountain Hermit** | Ember Caverns | Ch 22 | 17 | Defeat Boss | Unique: Vajra Fists |
| **The Scorched Library** | Ember Caverns | Ch 22 | 17 | Seize | A generated recruit joins |
| **The Silent Horn** | Ember Caverns | Ch 24 | 18 | Survive 8 turns | Unique: Gjallarhorn |
| **Ashes of the Phoenix** | Ember Caverns | Ch 24 | 18 | Defeat Boss | Unique: Phoenix Heart |
| **Oath of the Last Knight** | Fallen Citadel | Ch 25 | 20 | Defeat Boss | Unique: Durandal |
| **The Spear in the Crypt** | Fallen Citadel | Ch 27 | 21 | Seize | Unique: Longinus |
| **The Convergence** | Fallen Citadel | Ch 30 | 23 | Defeat Boss | Unique: Staff of the Magi |
| **The First Prayer** | Fallen Citadel | Ch 31 | 23 | Defeat Boss | Unique: Tome of Genesis |

The Unique rewards match `NPC_System.md` §9.3. Side missions pay **0.6 × G** and **+5 Rep**.

---

## 7. Echo Missions

After the player clears a region's boss, the **mini-boss maps from the route they did not take** appear as repeatable **Echo missions**.

- They use the original maps and level, with the usual drops.
- They give **no recruits** and no story.
- They pay **0.6 × G** and give **no Rep**.
- Each can be replayed. This keeps every T3 material reachable.

---

## 8. Recruit Timeline

When each of the 24 recruitment milestones resolves (`NPC_System.md` §10). Milestones control the level, timing, and route lock; they do not prescribe a recruit's identity.

| Chapter | Recruit | Level | How |
|---|---|---|---|
| 1 | Bran Ironhand | 3 | Story |
| 2 | Lirael Windsong | 3 | Story |
| 3 | Mira Hollis | 4 | Story |
| After 3 | Tobias Fenn | 5 | Side: Singed Eyebrows |
| After 4 | Kael Swiftpaw | 5 | Side: The Poacher’s Trail |
| After 8 | Sylva Greenmantle | 6 | After the Elder Treant |
| 9 | Garrick Stonebrow | 8 | Story |
| 10 | Isolde Verne | 9 | Story |
| After 10 | Nerys Tidecaller | 9 | Side: The Drowned Lighthouse |
| After 11 | Rook Ashby | 10 | Side: A Hand of Cards |
| 12 | Fenwick Thrum | 10 | Story |
| After 16 | Dara Stonehelm | 11 | After the Warden |
| 17 | Valka Emberlance | 16 | Story |
| After 18 | Zephyra Vale | 17 | Side: The Storm Archive |
| After 19 | Hakon Redfang | 17 | Side: The Mountain Kitchen |
| 20 (Main Pass) | Ulrik Valenhart | 16 | Route-exclusive |
| 20 (Hidden Trail) | Sable Quickfingers | 16 | Route-exclusive |
| After 22 | Orin Vale | 17 | Side: The Scorched Library |
| 25 | Seraphine Dawnmere | 21 | Story |
| 26 | Thalia Frostwind | 21 | Story |
| 28 (Front Gate) | Drogan Ironbottom | 22 | Route-exclusive |
| 28 (Forgotten Stair) | Mordecai Graves | 22 | Route-exclusive |
| 30 | Ivy Windrunner | 23 | Story |
| 31 | Cassian Frostmere | 24 | Story |

A playthrough therefore recruits **22 of 24** NPCs plus the player's lead.

---

## 9. Guild Rank Pacing

Expected Reputation by chapter, from `Guild_System.md` §3: +10 per story battle, +40 for a first mini-boss, +150 per boss, plus an average share of side missions (+5 each) and about half of the available dispatch quests. Hidden Trail and Forgotten Stair routes shown.

| Ch | Title | Expected Rep | Guild Rank |
|---|---|---|---|
| 1 | A Quiet Road | 40 | 1 |
| 2 | Wolves at Hollow Brook | 80 | 1 |
| 3 | The Blighted Grove | 120 | 1 |
| 4 | Poachers’ Camp | 160 | 1 |
| 5 | Queen of the Gale | 240 | 1 |
| 6 | Roots in the Dark | 280 | 1 |
| 7 | The Thornheart | 360 | 2 |
| 8 | The Elder Treant | 550 | 2 |
| 9 | The Drowned Gate | 601 | 2 |
| 10 | Tidewatch Harbor | 651 | 2 |
| 11 | Whispers in the Water | 742 | 2 |
| 12 | The Cultist Cellars | 792 | 2 |
| 13 | The Colossus Hall | 883 | 3 |
| 14 | Flooded Corridors | 974 | 3 |
| 15 | The Frozen Vault | 1064 | 3 |
| 16 | The Warden | 1265 | 3 |
| 17 | Embers Below | 1322 | 3 |
| 18 | The Fork | 1380 | 3 |
| 19 | Smoke and Shadow | 1438 | 4 |
| 20 | The Ashen Hollow | 1535 | 4 |
| 21 | Sable’s Gambit | 1632 | 4 |
| 22 | Molten Halls | 1730 | 4 |
| 23 | The Drake’s Roost | 1828 | 4 |
| 24 | The Infernal Wyrm | 2035 | 4 |
| 25 | The Hollow Road | 2091 | 4 |
| 26 | The Fork | 2148 | 5 |
| 27 | Down the Forgotten Stair | 2204 | 5 |
| 28 | The Sunken Cellar | 2300 | 5 |
| 29 | The Revenant’s Crypt | 2396 | 5 |
| 30 | The Throne Approach | 2492 | 5 |
| 31 | The Last Court | 2549 | 5 |
| 32 | The Hollow King | 2755 | 5 |

Summary: **Rank 2** by chapter 7, **Rank 3** by chapter 13, **Rank 4** by chapter 19, and **Rank 5** by chapter 26. Rank unlocks squad size 6, 7, 8, and 9 beyond the starting five-member squad (`Guild_System.md` §3.2). A player who ignores dispatch quests reaches each rank about one region later.

---

## 10. Story Spine **[PROPOSED]**

*Working story. Names are placeholders; the final title and script are open.*

### Premise

Long ago the kingdom of **Aldermere** was threatened by the **Hollowing**, a curse that drains life and meaning from everything it touches. The king bound the curse behind **four Wards**, each held by a guardian: the **Elder Treant** (life), **the Warden** (order), the **Infernal Wyrm** (fire and might), and **the king himself**, the **Hollow King**. Centuries later the Wards are failing and the guardians are changing.

The **player's lead** is the captain of a small wandering **guild**: a band of people whose skills are cooking, mending, crafting, singing, and fighting. Their camp is their home. The campfire is the game's recurring symbol.

### Themes

- **Home is something you keep alive.** Each recruit's subclass is how they keep the camp going.
- **Guardians who held too long.** Every boss is a protector who became a danger. The question is whether to end them or free them.

### Acts

| Act | Beat |
|---|---|
| **I. The Blight** | A blight spreads from the Whispering Forest. The guild meets Bran, Lirael, and Mira, and learns the Elder Treant has changed. Defeating it frees the Forest but reveals the Ward is breaking. |
| **II. The Drowned Order** | The trail leads under the old harbor. The Warden, keeper of the seals, has locked the dungeon to stop the Hollowing but also trapped everyone inside. The guild frees the dungeon and learns the next Ward is burning. |
| **III. The Burning Pass** | In Ember Caverns the guild chooses the Hidden Trail or the Main Pass. The Infernal Wyrm is guarding a gate it can no longer open. The player learns the Hollow King is not the cause but the last seal. |
| **IV. The Hollow Court** | In the Citadel the guild chooses the Forgotten Stair or the Front Gate. The Hollow King waits on a throne of ash, holding the last seal with the last of his will. |

### Ending

The Hollow King is defeated in battle. The epilogue shows the camp, the roster, and the **route choices** (Hidden Trail or Main Pass, Forgotten Stair or Front Gate) as short variations in who stands beside the fire. A final player choice (end the curse or take up the Ward) is **[OPEN]**.

---

## 11. Open Items

| Topic | Status |
|---|---|
| Final title (working titles: *Campfire Chronicles*, *Embers of the Hollow Crown*) | **[OPEN]** |
| Final script, dialogue, and character arcs | **[OPEN]** |
| New Game+ (carry-over, access to the other route's recruit) | **[OPEN]** |
| A final story choice at the end | **[OPEN]** |
| Map layouts (tile-by-tile) for each chapter | **[OPEN]** (production) |
| Chapter-by-chapter tuning of enemy counts and placements | To test in the vertical slice |
| Difficulty modes beyond Normal and Classic | **[OPEN]** |
| City-specific services and the placement of additional city nodes | **[OPEN]** — the current regional cities are the initial authored hubs |
| Adventure Guild candidate pool, appearance odds, refresh timing, and fees | **[OPEN]** — do not replace guaranteed story/side-mission recruits |
| Random event appearance and refresh rules | **[OPEN]** |
| Field Camp support-slot count and portable services | **[OPEN]** — Guild System §2.3 |

---

**End of Document**
