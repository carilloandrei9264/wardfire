# M4 Guild Loop — Implementation Checkpoint

**Date:** 2026-12-14
**Status:** Guild-only M4 implementation and acceptance complete; full-campaign content deferred
**Scope:** Vertical Slice Plan milestone M4

## Done

- Added a persistent Guild Hall saved through the existing IndexedDB save database.
- Added rank and reputation foundations, with a Rank 1 guild, 4-unit squad limit, and 2 dispatch slots.
- Added roster and squad management with at least one squad member enforced.
- Added class-compatible equipment: Iron Sword, Oak Bow, Healing Staff, and Ember Staff.
- Applied equipped attack, magic, and defense bonuses to battle combat derivation.
- Added shop purchases for Potions and Phoenix Downs.
- Added material selling and Potion crafting from Herb and Clean Water.
- Added battle-timed Mining and Training dispatch foundations with return timers.
- Connected battle victories to guild gold, reputation, and material drops.
- Added a top-bar Guild Hall entry point and victory-screen camp entry.
- Added focused Guild Hall unit tests and preserved the existing M3 save compatibility.
- Connected guild inventory and unit experience to campaign battle creation; used items and earned XP persist back to the guild.
- Added equipped-stat application and purchase-based ownership for the prototype weapons.
- Made victory/retreat processing idempotent by battle ID, and atomically saves terminal battle state with guild rewards.
- Fixed battle-save record versioning after the IndexedDB database version increase.
- Added Training and Trade dispatch actions, including mastery-point, gold, and gathered-material rewards.
- Added Diplomacy dispatches: Rank 2 and a Diplomat are required, each three-battle dispatch grants one Favor to its region's settlement, and Favor totals persist across saves.
- Added Hunting, Foraging, and Fishing dispatches, rank-locked gathering durations, and yield scaling from duration, party size, and matching specialists.
- Added region-specific gathering ambush rates (Whispering Forest 10%, Sunken Dungeon 15%, Ember Caverns 20%, Fallen Citadel 25%), plus 5 points per battle beyond the first; Scouts and Hunters reduce risk as designed, and ambushes halve material yield with floor rounding.
- Persisted the region on each dispatch and migrate older dispatch records to Whispering Forest.
- Added region metadata to campaign maps, one-time mini-boss/boss reputation rewards, and saved region-boss clears.
- Added region-specific gathering material pools and duration-based T1/T2/T3 rolls. T3 is limited to 3+ battle dispatches in cleared regions; Rank 3+ four-battle expeditions guarantee at least one T2 when the selected region/type has a valid T2 pool.
- Applied the proposed Miner T2 chance and matching-subclass tier shifts.
- Added recent dispatch return messages for gathering, Trade, and Training; existing saves default the new history to empty.
- Updated the Guild Hall dispatch form to select one to three idle units per dispatch, matching the engine's crew support.
- Added legacy save migration from the earlier generic gathering dispatch type.
- Missing legacy progression markers still migrate; malformed region/boss progression values in saved guild records are rejected explicitly.
- Added the initial persistent Wounded state: a wounded unit is excluded from the next battle and recovers after a completed battle.
- Added always-stocked T1 material purchases using the Economy System's published prices.
- Added two-per-visit stock for Spice, Vellum, and Arcane Ink; remaining stock is saved, migrated for older saves, and replenished on each unique return to camp.
- Added Phoenix Down as a rare consumable stocked at two per visit from Sunken Dungeon onward; stock is saved, legacy saves initialize full stock, and unique camp returns replenish it.
- Added Hi-Potion and Hi-Ether to the same limited-stock shop, with their documented 60% max HP and 35% max MP battle effects.
- Added their documented Alchemist crafting recipes, material requirements, and Rare-tier crafting fees.
- Added Remedy and Calming Incense as limited rare stock with documented Herbalist recipes; Remedy lets the player choose up to three active statuses, and Calming Incense removes Fear.
- Implemented Fear's documented 50% main-action loss roll and extended it to player and enemy turns.
- Material sales now use the published T1/T2/T3 values, display the per-unit payout, and reject unknown materials or invalid quantities.
- Added the draft's four Common body armor options with class restrictions, DEF/MR bonuses, and combat integration.
- Added their documented crafting recipes, fees, and Blacksmith/Tailor requirements to the Guild Hall.
- Added four Common helmets with armor-weight compatibility, separate helmet slots, DEF/MR bonuses, and documented crafting recipes.
- Added the Common Iron Tower Shield and Round Buckler with class restrictions, a separate shield slot, DEF/MR bonuses, and Blacksmith/Carpenter recipes.
- Added the Common Prayer Buckler with its documented DEF/MR bonuses and Carpenter recipe; like other small shields, it is limited to Warrior, Axeman, and Swordsman.
- Enforced shield access for Warrior, Axeman, and Swordsman only; Axeman/Swordsman use bucklers and small shields. Priest and Shaman are book-only and cannot equip shields or staves.
- Replaced the Priest Healing Staff equipment with Prayer Book and added Grimoire of Shadows; legacy Healing Staff ownership/equips migrate to Prayer Book.
- Added four Common accessories with the three-item-per-unit limit, their combat bonuses, and Jeweler/Tailor crafting recipes.
- Training dispatch units now earn full battle XP, with the documented +20% bonus when a Scholar is assigned.
- Added the Maid/Butler camp service to recover one wounded unit per unique camp return, with save migration and validation.
- Kept the M3 Mechanics Lab outside the campaign guild economy.

## Validation

- `npm test` — 9 test files, 120 tests passed.
- `npm run build` — TypeScript check and Vite production build passed.
- `git diff --check` passed; only existing line-ending normalization warnings were reported.
- Isolated-origin UI smoke on port 4182 confirmed the Guild Hall opens and rare gear passives render in roster, shop, and crafting views without touching the user's existing browser save.
- Added integration coverage for quest acceptance, linked dispatch completion, reward payout, save/reload linkage, legacy quest-board migration, region changes, Scholar Research targets, duplicate-safe recruit joins, and route-exclusive recruits.
- Isolated-origin browser smoke acceptance confirmed the Quest Board renders, a selected idle Herbalist can accept Herbalist's Request, the linked dispatch is created, and the accepted offer survives reload. The isolated origin kept the user's existing browser save untouched.

## Guild-only M4 completion

- Implemented all documented Guild dispatch categories through the battle timer, including Performance, Gambling Den, Recon, Research, and Appraisal outcomes.
- Implemented the rotating regional Dispatch Quest board, offer validation, linked dispatches, saved progress, and tiered rewards.
- Implemented the 24-entry recruit catalog, idempotent node-clear awards, route-exclusive checks, and duplicate protection.
- Implemented blueprint-gated Rare equipment, recipes, class locks, combat passives for cataloged Rare gear, and in-game passive descriptions. Added the missing Piercing Lance, Ki Gauntlets, and Shadow Dagger catalog entries; Ember Staff now uses its documented Rare recipe and Kindling passive.
- Implemented settlement Standing shop discounts, bonus limited stock, the regional one-per-visit deal, and Standing-based regional quest unlocks.
- Fixed Fortress Plate's Bulwark effect to reduce incoming physical damage by the documented amount when surrounded.
- Preserved the equipment locks: shields are Warrior/Axeman/Swordsman only; Axemen and Swordsmen are limited to bucklers/small shields; Priest and Shaman are book-only and cannot equip shields or staves.
- Full campaign maps, transitions, most recruit-node triggers, and deployment of new recruits on the existing prototype maps remain deferred under the selected Guild-only scope.
- Full-suite, production build, diff checks, and isolated-origin Guild Hall smoke acceptance pass.

## M4 expansion implementation notes

- The quest board is generated for the region selected by the currently opened Guild Hall. Current standalone chapter selection is a prototype region selector, not campaign progression/unlock logic.
- The current maps reuse the Chapter 1 test squad. New catalog recruits enter the saved roster, but most have no corresponding campaign map/unit placement yet and therefore cannot be deployed on the existing maps.
- The equipment restrictions remain intentional: only Warrior, Axeman, and Swordsman can equip shields; only Warrior can use broad shield types; Axeman/Swordsman are limited to bucklers and small shields. Priest and Shaman use books only and cannot use staves or shields.

The Vertical Slice Plan's basic M4 exit condition (battle → camp → battle) and the agreed Guild-only M4 acceptance are met. M4 is ready to close and work can move to M5; full-campaign maps, transitions, and campaign acceptance remain explicitly deferred.
