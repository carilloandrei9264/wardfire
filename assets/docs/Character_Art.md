# Character Art

**Version:** 1.0 (placeholder art)  
**Focus:** The pixel character sprites (one per race), the class emblems (one per class), and how they appear on the map and on character cards.  
**Status:** The decision below is **[LOCKED]**. Sizes, colors, and layouts are **[PROPOSED]** placeholder art, made so it can be replaced later without code changes.  
**Replaces:** the earlier dot-icon concept with 68 race-and-class icons.  
**Related:** `Vertical_Slice_Plan.md` §2, `Class_System.md`, `NPC_System.md`, `Enemy_Art.md`.

---

## 1. Decision **[LOCKED]**

- Every player character uses **one of 4 pixel sprites**, one per race. The sprites are **reused for every class**.
- **Class is shown by an emblem** (17 emblems), not by the sprite. The emblem appears on the **character card**, and optionally as a **small badge on the map**.
- Why: it cuts the art from 68 variants to 4 sprites plus 17 emblems, and it keeps one clear place where class is shown.

---

## 2. Race Sprites

| Race | Look | Tunic | Hair |
|---|---|---|---|
| **Human** | Plain. No extra features | Blue (`#4F7CAC`) | Brown |
| **Elf** | **Pointy ears** | Green (`#4E9A64`) | Pale blond |
| **Dwarf** | **Beard** | Red-brown (`#A5493F`) | Auburn (beard `#B5651D`) |
| **Beastkin** | **Beast ears and a tail** | Tan leather (`#B08A4A`) | Brown (ears and tail `#D98B3A`, pale tail tip) |

Each race has its own tunic color so the four stay easy to tell apart at a glance. Class color is **not** used on the sprite.

### 2.1 Technical spec

| Item | Value |
|---|---|
| Size | **16 × 16 pixels**, transparent background |
| Outline | 1 pixel, dark (`#181820`) |
| Facing | One front-facing sprite. **Flip horizontally** for left or right. Facing is also shown by the facing triangle |
| Anchor | Bottom center (the feet touch the tile's center line) |
| Scale | **Whole-number scaling only** (2× = 32 px, 3× = 48 px, 4× = 64 px) with nearest-neighbor, never smoothed (`image-rendering: pixelated`) |
| Files | `assets/arts/character-art/sprites/<race>.png` (16 px) and `assets/arts/character-art/sprites/x4/<race>.png` (64 px preview) |

### 2.2 Animation (done in code, no extra frames)

| State | How |
|---|---|
| **Idle** | A 1-pixel up-and-down bob, about 2 times per second |
| **Move** | Slide between tiles with the same bob |
| **Attack** | A short lunge toward the target and back |
| **Hit** | A brief white flash |
| **Guard** | A dashed white ring around the base |
| **Fallen** | The sprite lies at 40% opacity with the **Death Countdown** number on it |
| **Wounded** (Guild Hall) | A small bandage mark in a corner |

---

## 3. Class Emblems

17 emblems, one per base class. They are flat vector badges (a class-colored circle with a simple symbol), so they stay crisp at any size. Paths in the table are relative to `assets/arts/character-art/`.

| Class | Code | Color | Symbol | File |
|---|---|---|---|---|
| Warrior | WAR | `#C0272D` | Shield with a cross | `emblems/warrior.svg` |
| Axeman | AXE | `#D35400` | Axe | `emblems/axeman.svg` |
| Swordsman | SWD | `#4682B4` | Upright sword | `emblems/swordsman.svg` |
| Lancer | LAN | `#8B5A2B` | Angled spear | `emblems/lancer.svg` |
| Monk | MNK | `#FFBF00` | Closed fist | `emblems/monk.svg` |
| Thief | THF | `#5D6D7E` | Angled dagger | `emblems/thief.svg` |
| Archer | ARC | `#228B22` | Bow and arrow | `emblems/archer.svg` |
| Bard | BRD | `#E75480` | Musical note | `emblems/bard.svg` |
| Fire Mage | FIR | `#FF4500` | Flame | `emblems/fire_mage.svg` |
| Water Mage | WTR | `#1E90FF` | Water drop | `emblems/water_mage.svg` |
| Earth Mage | ERT | `#7B6B2F` | Mountain | `emblems/earth_mage.svg` |
| Wind Mage | WND | `#12A3A3` | Wind gusts | `emblems/wind_mage.svg` |
| Lightning Mage | LTN | `#F2D01F` | Lightning bolt | `emblems/lightning_mage.svg` |
| Verdant Mage | VRD | `#7CCB2C` | Leaf | `emblems/verdant_mage.svg` |
| Ice Mage | ICE | `#7FE0F0` | Snowflake | `emblems/ice_mage.svg` |
| Priest | PRS | `#F5E6A8` | Cross in a halo | `emblems/priest.svg` |
| Shaman | SHM | `#5B2A86` | Crescent moon | `emblems/shaman.svg` |

### 3.1 Sizes

| Where | Size |
|---|---|
| Character card | 56–64 px |
| List rows and menus | 24–32 px |
| Map badge (optional) | 16–20 px |

### 3.2 Promoted classes

A promoted unit keeps its **base class emblem** and gets a **gold ring** (`#E0A81C`, about 3 px) drawn around it, plus the promoted class name (for example Knight, Archmage) on the card. The ring is drawn by the game; no separate files are needed.

---

## 4. Map Token

On the battle map a player unit is drawn from these layers:

| Layer | Detail |
|---|---|
| **Faction base** | An ellipse under the feet: **blue** (`#2F6FDE`) for the player. Enemies use **red** (`#D63A3A`) |
| **Sprite** | The race sprite at 2× or 3× |
| **HP bar** | A thin bar under the base (green HP, blue barrier) |
| **Name** | The first name under the bar (a setting turns it on or off) |
| **Facing mark** | A small triangle at the edge of the base |
| **Status dots** | Up to 4 tiny colored dots above the sprite (`Vertical_Slice_Plan.md` §2.5) |
| **Class badge** | The **class emblem**, small, at the top right of the sprite. **A setting turns it on or off** |
| **Selected** | A white outline |

Units of the **same race and class look identical on the map**. The name label tells them apart. A per-recruit tint or hair color is **[OPEN]**.

---

## 5. Character Card

The card is the main place where class is shown.

### 5.1 Full card (about 300 × 212 px)

| Zone | Content |
|---|---|
| **Header** | Name |
| **Portrait** | The race sprite at 6× on a dark panel |
| **Emblem** | The class emblem (gold ring if promoted) |
| **Class and level** | Class name (promoted name if promoted), Level, Race |
| **Subclass** | The lifestyle subclass (for example Blacksmith) |
| **Traits** | The two traits (recruits) |
| **Bars** | HP, STM, MP with numbers |

On tap or hover, the card expands with attributes, equipment, skills, and statuses (`Stat_System.md`).

### 5.2 Compact card (list rows)

A row shows the **sprite (2×), name, emblem (24 px), level, and HP bar**. A state tag shows **Deployed**, **Idle**, **On dispatch**, or **Wounded** (`Guild_System.md` §2).

### 5.3 Where cards appear

The battle unit panel, the squad picker, the roster in the Guild Hall, dispatch assignment, and the level-up screen.

---

## 6. Files

```
assets/arts/character-art/
  sprites/          human.png  elf.png  dwarf.png  beastkin.png        (16 x 16)
  sprites/x4/       the same four at 64 x 64 (preview)
  emblems/          17 SVG files (64 x 64 viewBox), one per class id
  emblems/png/      the same 17 at 96 x 96 (preview)
  previews/         Sprites_Sheet.png  Emblems_Sheet.png  Map_Token_Mockup.png  Character_Card_Mockup.png
```

The combined preview collection is in `assets/arts/previews/`.

Class ids: `warrior`, `axeman`, `swordsman`, `lancer`, `monk`, `thief`, `archer`, `bard`, `fire_mage`, `water_mage`, `earth_mage`, `wind_mage`, `lightning_mage`, `verdant_mage`, `ice_mage`, `priest`, `shaman`.

---

## 7. Open Items

| Topic | Status |
|---|---|
| Enemy sprites (the slice uses colored squares until then) | **[OPEN]** |
| Four-direction sprites and walk frames | **[OPEN]** (later) |
| Pixel-art versions of the emblems, to match the sprites | **[OPEN]** |
| Per-recruit variation (hair or tunic tint) and unique portraits for the lead | **[OPEN]** |
| Larger sprites for bosses | **[OPEN]** |
| Hand-drawn replacement art | **[OPEN]** |

---

**End of Document**
