# UI System Specification

**Version:** 1.2 (implementation update, 2026-12-16)\
**Focus:** Implemented screen flows and battle controls, plus proposed HUD, forecast, inspection, and campaign UI designs.\
**Style Direction:** Use broad readability ideas from tactical RPGs such as *Fire Emblem: The Sacred Stones* and *Final Fantasy Tactics*—not their layouts or assets. Wardfire uses its own visual language and original compositions.\
**Depends on:** `Battle_System.md`, `Stat_System.md`, `Skill_System.md`, `Guild_System.md`.

**Implementation status (2026-12-16):** The browser prototype includes the title/home flow, game modes, three-slot save manager, character creation, discovery-based Extras, categorized Field Guide, world map, location menus, city services, Guild Hall, and limited Field Camp. Sections 1–5 remain design targets except where a current behavior is explicitly noted; Section 6 records implemented screen flows and separates them from planned screens.

---

## 1. Design Principles

1. **Zero Clutter by Default:** Keep the battlefield dominant and unobstructed during navigation. Chapter 1 currently pilots a 24×12 map; other map dimensions are specified in `Terrain_Art.md`. HUD panels float in screen corners and dynamically swap sides if the cursor moves beneath them.
2. **Every Number Explained:** Pressing the **Inspect / Help button** (`Select` / `R` / Right-Click) on *any* stat, terrain modifier, status icon, or forecast tag opens a concise 1–2 sentence tooltip explaining the exact mechanic.
3. **No Hidden Math:** All deterministic rules from `Battle_System.md` (angle multipliers, elemental combos, follow-up STM checks, Guard halving, and Death Countdowns) are surfaced before the player commits an action.
4. **Input Parity:** Designed for seamless D-Pad/Controller navigation (*Sacred Stones* style) and Mouse/Touch hover-and-click.

---

## 2. Battle Map HUD (Exploration & Navigation State)

When moving the cursor across the grid without a unit locked in, the screen displays four modular corner elements:

### 2.1 Top-Left / Top-Right: Unit Summary Card

Appears only when hovering over an occupied tile (or fallen ally marker). Automatically flips to the opposite top corner if the cursor enters its zone.

* **Header:** Mini-portrait, Unit Name, Class/Subclass badge, and Faction frame (**Blue** = Player, **Red** = Enemy, **Green** = Ally/NPC, **Gray** = Exhausted).
* **Three Resource Bars:**
  * **HP:** Current / Max (solid green/yellow/red bar).
  * **STM:** Current / Max (amber bar, with a tick mark at `5 STM` when a unit has enough Speed for a basic follow-up).
  * **MP:** Current / Max (azure bar).
* **Status & Countdown Strip:** Displays up to 5 active status icons with remaining turn numbers (e.g., `Burn 2`, `Wet 3`, `Guard`).
  * **Fallen Allies:** Replaces resource bars with a pulsing **Death Countdown (`4` → `1`)** badge and a `"Revive Needed"` tag.
  * **Bosses / Elites:** Displays a crown/shield emblem indicating halved Flank/Rear bonuses (`Flank +5%`, `Rear +12%`).

### 2.2 Bottom-Left / Bottom-Right: Tile & Facing Inspector

Always visible while the cursor is on the map; dodges the cursor horizontally.

* **Terrain Name & Move Cost:** e.g., `Ruins (Cost: 2)` or `Shallow Water (Cost: 2)`.
* **Combat & Hazard Modifiers:**
  * Static buffs: `DEF +15%`, `AVO +5%`, or `AVO -5%`.
  * Phase-end triggers: `Heal 10% HP (Turn Start)`, `10% Fire DMG + 30% Burn (Phase End)`, or `Applies Wet (3T)`.
* **Support Adjacency Indicator:** When hovering over a unit, displays a small shield/sword badge (`+3% AVO` for 1 adjacent ally, `+5% AVO / +3% DMG` for 2+ adjacent allies).

### 2.3 Top-Center: Phase, Turn & Objective Banner

A slim, translucent pill bar pinned to the top center:

* **Turn Counter & Phase:** `Turn 3 — Player Phase` (turns crimson during `Enemy Phase`).
* **Win Condition Summary:** e.g., `Rout Enemy (7 Left)`, `Defeat Boss`, `Seize Throne`, or `Survive (2/6 Turns)`.
* **Global Danger Zone Toggle (`ZR` / `Tab`):** Highlights all tiles threatened by enemy movement + attack/skill ranges in a translucent violet tint. Individual enemies can also be toggled on/off to isolate specific threat zones.

### 2.4 On-Grid Visual Signifiers

* **Facing Chevrons:** Every standing unit has a crisp directional arrow/chevron beneath its sprite base indicating which of the 4 orthogonal directions it faces.
* **Charge Spell Markers:** Any tile targeted by a 1-turn Charge spell (friendly or enemy) pulses with a glowing rune border and a `Resolves Next Turn` floating icon so players can move allies out of enemy AoEs.
* **Fog of War:** Unseen tiles beyond the 5-tile unit vision radius are veiled in soft mist.

---

## 3. Movement, Action Menu & Facing Lock

### 3.1 Movement Preview

Selecting an active player unit highlights:

* **Blue Tiles:** Reachable movement tiles (accounting for terrain cost and pass-through allies).
* **Red Perimeter:** Maximum attack/skill threat range from reachable tiles.
* **Path Ribbon:** Drawing the cursor across blue tiles renders a dotted path arrow showing exact **Move Points spent** and previews the unit's **new facing direction** (defaulting to the direction of its last step).

**Current prototype behavior:** During the Player Phase, left-clicking an available ally shows blue movement tiles and red basic-attack range from its current and reachable positions. Left-clicking a visible enemy previews its reachable movement in blue and attack range in red without changing battle state. An enemy that has already moved shows no movement tiles. Clicking an ally or empty map tile closes an enemy preview. When an attack, skill, or item is being targeted, enemy clicks continue to select valid targets.

### 3.2 Contextual Action Pop-Up

Confirming a destination tile opens a compact vertical command menu anchored beside the unit (mirroring *Sacred Stones*):

* **Attack** *(hidden if no target in weapon range)*
* **Skills** *(opens categorized list of STM/MP abilities)*
* **Item** *(opens the unit's 3-slot battle pouch)*
* **Guard** *(shows preview badge: `DEF +30% / MR +15% / 2× Regen`)*
* **Interact** *(appears only next to chests, doors, or levers)*
* **Wait** *(shows preview badge: `2× Regen`)*

### 3.3 Skill Selection Sub-Menu

Inspired by *FFT*'s clean ability lists, each row displays:

* **Skill Name & Element Icon** (e.g., Fire, Ice, Lightning, Holy, Physical)
* **Resource Cost:** Color-coded `15 STM` or `12 MP` (grayed out if insufficient resources or `Silenced`)
* **Timing & Cooldown Tag:** `Instant` or `Charge 1T`, paired with `Ready` or `CD: 2T`
* **Shape Tag:** `Single`, `Radius 1`, `Line 3`, `Cross`, or `Arc`

### 3.4 AoE Grid & Directional Facing Confirmation

* **AoE / Shape Preview:** Hovering over a target tile with a multi-tile skill highlights the exact affected diamond, line, cross, or arc in bright gold. Allies inside the area show a `"No Friendly Fire"` safe icon.
* **4-Way Facing Lock (End of Turn):** After executing an action (or choosing **Wait**), four glowing directional arrows appear around the unit's tile. Pressing a direction (or clicking a side) locks the unit's facing and ends its turn. Pressing `B` / Cancel before confirming facing rewinds movement if no main action was taken.

---

## 4. The Hybrid Pre-Action Combat Forecast

Selecting a target for **Attack** or **Skill** brings up a symmetrical, two-column comparison panel (*Sacred Stones* layout enriched with *FFT* situational readouts):

```text
+-----------------------------------+-----------------------------------+
| [ATTACKER]  Vanguard (Lv. 10)     | [DEFENDER]  Skeleton Knight       |
| Greatsword  |  Physical           | Broadsword  |  [UNDEAD]           |
+-----------------------------------+-----------------------------------+
| HP:   48  ────────────────►  48   | HP:   52  ───────►  14 (-38)      |
| STM:  24  ─► 19 (Follow-Up -5)    | Status: [Wet 2T]                  |
+-----------------------------------+-----------------------------------+
| DMG:   19 ×2   (Follow-Up!)       | DMG:   12       (Counter!)        |
| HIT:   88%                        | HIT:   72%                        |
| CRIT:  15%     (×1.5 DMG)         | CRIT:   5%                        |
+-----------------------------------+-----------------------------------+
| MODIFIERS:                        | MODIFIERS:                        |
| ▲ Rear Attack (+25% DMG, +10% CRT)| ■ Ruins Terrain (+15% DEF,+5% AVO)|
| ⚡ Combo: Wet + Lightning (+30%)  | 🛡 Guarding (Angle Halved)        |
+-----------------------------------+-----------------------------------+
```

### Key Forecast Elements

* **Projected HP Bar:** The defender's HP bar visually blinks the exact segment of damage about to be dealt (or healed, in green). If a **Barrier** is active, a cyan shield bar absorbs damage first before red HP blinks.
* **Follow-Up Indicator (`×2`):** Appears automatically on basic attacks when `Attacker SPD ≥ Target SPD + 5` and `Attacker STM ≥ 5`, showing the `5 STM` deduction in the resource row.
* **Counter Warning:** Only appears if the defender has an active melee counter skill/stance/gear (or an adjacent Archer has **Intercept**). Displays `"Cannot Counter"` if the skill is uncounterable, ranged, or the target is disabled.
* **Situational Modifier Badges:**
  * **Angle Tag:** `Front`, `Flank (+10% DMG / +5% HIT)`, `Rear (+25% DMG / +10% CRT)`, or `Boss Half`.
  * **Affinity & Elemental Combos:** Highlights `Weakness (×1.25)`, `Holy vs Undead (×1.5)`, or live combo triggers like `Wet + Lightning (+30% DMG, 75% Paralyze)`.
  * **Defense Modifiers:** Lists active Terrain buffs, `Guard`, `Adjacent Ally` evasion, and total Damage Reduction %.

---

## 5. Unit Inspection Sheet (`R` / `Select` Button)

Pressing **Inspect** on any unit opens a full-screen, three-tab character sheet with persistent left-side identity art and right-side tabbed data:

* **Left Panel (Always Visible):**
  * Full character portrait, Name, Race, Class & Subclass, Level & XP bar, and active **Morale** state (`Inspired +3%`, `Steady`, or `Weary -3%`).
  * Current **HP / STM / MP** numbers alongside per-turn regeneration rates (`+18 STM / +2 MP per turn`, `2× on Guard/Wait`).
  * **Move** stat and **Equipment Summary** (Weapon, Armor, Accessory).
* **Tab 1 — Core Stats & Combat Totals:**
  * Primary attributes (`STR`, `MAG`, `SKL`, `SPD`, `LCK`, `DEF`, `MR`).
  * Derived combat metrics (`Offense`, `Accuracy`, `Evasion`, `Crit Rate`, `Damage Reduction %`).
  * Elemental Affinities & Resistances grid.
* **Tab 2 — Skills, Passives & Cooldowns:**
  * Equipped Active Skills with full descriptions, `STM/MP` costs, `Cooldown` counters, and range diagrams (`Diamond`, `Line`, `Cross`, `Arc`).
  * Active Passives, Racial Traits, and **1/Battle** charges (e.g., `Miracle: Available` or `Used`).
* **Tab 3 — Battle Pouch & Status Log:**
  * The unit's **3 Battle Pouch slots** (showing remaining uses on potions, Phoenix Downs, etc.).
  * Detailed breakdown of every active buff, debuff, terrain effect, and status immunity currently affecting the unit, with remaining turn durations.

---

## 6. World Map, Cities, and Field Camps

The world map is fixed and authored: cities and named wilderness places are connected by set routes. Players choose destinations but never place or rearrange locations. Use Wardfire's own map art, labels, and interaction patterns rather than copying a reference game's screen layout (`Campaign_Structure.md` §4).

**Prototype implementation note:** The current UI has eight connected locations (four cities and four wilderness areas), gates later regions behind chapter clears, and renders local encounters within wilderness locations. City event and recruit offers refresh on completed-battle cycles. The map, city services, Guild Hall, and camp are implemented as original Wardfire screens. Out-of-combat navigation, campaign setup, settings, and save management use full-page views; modal dialogs are reserved for combat details and outcomes.

The app opens on a title page with **Enter**, then a home menu with **Resume Chapter** (disabled when no campaign is available), **New Game**, **Load Game**, **Settings**, **Field Guide**, **Extras**, and **Quit**. **New Game** opens the Campaign / Skirmish / Events selector; the campaign flow continues through save-slot selection into character creation. Save-slot operations are in **Load Game**, not the home menu. The save manager has three independent campaign slots, each with guild state and chapter autosaves, and supports loading, copying, overwriting, restarting, and erasing a slot. The existing autosave format is retained as Save 1 for compatibility.

Character creation keeps the form inputs on the left and a live preview on the right. Changing race, class, or leader name updates the race sprite, class emblem, and displayed name; the layout stacks on narrow screens.

**Extras** contains the Bestiary, Equipment, Classes, and Subclasses references. Entries are discovery-gated and undiscovered content is shown as locked. **Field Guide** has eight categories in a left-hand list and the selected instructions in a right-hand panel: Battle Basics; Turn Flow & Actions; Movement & Terrain; Attacks & Combat Forecast; Skills, Resources & Items; Status Effects & Fallen Units; Objectives & Battle Conditions; and Guild, Progression & Saves.

In battle, squad cards show each member's name, class, HP, Stamina, Mana, and turn state. The map toolbar contains zoom and fit controls, Enemy Threat, Field Options, the legend, and battle supplies; **Battle Log** remains in the turn controls. The selected-unit action panel overlays the map. Outside attack, skill, and item targeting, clicking terrain or another map unit dismisses it while still processing the map click; selecting the current unit again or using its squad card reopens it. During targeting, the panel stays available so the player can confirm. Clicks on a different unit beneath the panel are routed to the map. Terrain hover shows its preview, while right-click or `R` opens detailed information. The **Inspect Map** mode is removed; **Field Options** remains available from the map toolbar.

### 6.1 Selecting a location

* Selecting a **city** opens a location card/menu instead of immediately launching a battle. Show the city's name, a short description, and only the services currently available there.
* The baseline city services are **Adventure Guild**, the player's **Guild Hall**, and a **special event** when one is present. The Adventure Guild contains the shop. The prototype rolls a 20% event chance per completed-battle cycle.
* Selecting a **wilderness location** shows its available story/side encounters and, between battles, an entry to the **Field Camp**. A Field Camp is not a separate world-map node and cannot be opened during a tactical battle.
* Returning from a service or camp returns the player to the same map location. Exact travel/return behavior for accepted missions is specified by the campaign flow.

### 6.2 Adventure Guild

Keep the Adventure Guild separate from the player's Guild Hall:

* **Missions:** browse and accept player-played quests/contracts that unlock or identify battle locations on the world map.
* **Recruiting:** show an optional candidate only when one is available; most visits should show none. The prototype uses a 10% chance per completed-battle cycle, generates from existing race/class/subclass data, and charges 100 gold as a provisional balance default. Story recruits remain separate.
* **Guild shop:** a distinct shop service. The prototype exposes consumables, materials, and equipment through the Adventure Guild.

The mission board is not the Guild Hall's Dispatch Board: Adventure Guild missions lead to encounters played by the player, while dispatches assign idle guild members to resolve off-screen work (`Guild_System.md` §2).

### 6.3 Player's Guild Hall

The Guild Hall appears as a full page reached from a city, not as a modal or an always-available map node. Its screens provide:

* Complete roster inspection and management, including equipment, squad selection, and removing members. Select a member card to expand their details and controls. Keep equipment choices collapsed per member by default and show only owned gear that member can equip. Larger rosters use a searchable, responsive member grid.
* Shared Guild Inventory grouped into consumables, materials, other items, and Codex discoveries. Consumables must be packed into carried supplies at the Guild Hall before battle.
* Workshop recipes grouped into consumables and equipment, and Dispatches grouped into contracts, active work, recent returns, and new assignments.

Do not present full-roster access or shared storage at a wilderness camp. Storage capacity and city-by-city access remain **[OPEN]** (`Guild_System.md` §2.1).

### 6.4 Wilderness Field Camp

The Field Camp can be opened at wilderness locations outside battle. Its compact screen shows only the traveling party and its **2 support-role slots**, assigned at a city Guild Hall. Example support roles include a Blacksmith and Herbalist. Support members are not combat deploys in this prototype.

Members left at the Guild Hall, the full roster, dispatch board, membership controls, and Guild Inventory are unavailable at camp. Show expedition supplies already carried by the party, but do not imply that camp can withdraw items from Guild Hall storage.

### 6.5 Planned battle preparation handoff (not implemented)

The following is a design target, not a description of a currently implemented preparation screen. The current prototype does not yet provide the complete formation, recon, deployment, meal, and supply-assignment flow described here.

1. **Squad & Formation:** Select up to the map's squad limit (graying out `Wounded` units with a `"Recovers Next Battle"` tag or a **Maid/Butler** `"Cure Wound (1/Camp)"` button). Choose between **Vanguard**, **Bulwark**, or **Swift** formations (showing doubled bonuses if a **Tactician** is deployed).
2. **Battle Pouch:** Equip up to **3 consumables** per deployed unit from supplies available to the party.
3. **Camp Meal & Recon:** Assign a **Chef** meal buff for the party and review **Recon** intel (enemy roster, elemental weaknesses, terrain hazards, and whether the map is an **Ambush** where enemies act first).
4. **Check Map & Deploy:** Inspect the full map layout, check enemy starting positions, and swap unit placements on highlighted deployment tiles (widened by +2 tiles if a **Tactician** is present).
5. **Start Battle / Save:** Save pre-battle state and launch Turn 1.