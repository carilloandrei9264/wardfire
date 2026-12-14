# Class System

**Version:** 1.0 (Clean Tables)  
**Focus:** Races, Base Classes, Promoted Classes, and Subclasses only.  
**Skills, numbers, and detailed mechanics live in the Skill System document.**

---

## Overview

Every unit is defined by three choices made at creation:

1. **Race** – Sets base attribute leans and grants one unique racial passive.
2. **Base Class** – Determines combat role, weapon/armor type, class passive, and the starting skill tree.
3. **Subclass** – A non-combat lifestyle profession used for crafting, gathering, camp life, and guild dispatches.

At **Level 15**, the unit promotes by choosing one permanent **Path**.  
Promotion changes the class name, upgrades or transforms the signature skill, and grants a new skill kit based on the chosen path.

| Class Group | Available Paths |
|-------------|-----------------|
| Physical classes | Specialist, Elemental, Light, Dark |
| Elemental Mages | Specialist, Dual (Archmage) |
| Priest | Specialist, Elemental (Theurge) |
| Shaman | Specialist, Elemental (Warlock) |

- **Specialist** deepens the original class.
- **Elemental** (physical) or **Dual** (mages) adds permanent elemental power.
- **Light** and **Dark** add holy or dark support kits (physical classes only).
- Holy magic belongs only to the Priest line. Dark magic belongs only to the Shaman line. Both scale primarily with **FTH**.
- Subclasses never change with promotion.

---

## 1. Races

| Race | Design Identity / Flavor | Signature Passive | Attribute Lean |
|------|--------------------------|-------------------|----------------|
| **Human** | Adaptable generalists who thrive through flexibility and hard work rather than innate power. | **Versatile** – Needs 20% fewer mastery points to rank up any skill school. | Balanced across all attributes |
| **Elf** | Graceful and long-lived folk with a natural affinity for magic and precision. | **Arcane Precision** – Increased accuracy and critical rate with spells and bows. | High Magic & Accuracy; lower HP & Defense |
| **Dwarf** | Stout, enduring people renowned as craftsmen and unbreakable front-line fighters. | **Sturdy** – Reduced physical damage taken, resistance to Stun, and crafting bonus (Blacksmith, Miner). | High HP & Defense; lower Speed & Movement |
| **Beastkin** | Agile, predatory humanoids driven by instinct and the thrill of the hunt. | **Predator's Instinct** – Elevated critical hit chance, evasion, and mobility. | High Speed & Critical Rate; lower Magic |

---

## 2. Base Classes

| Base Class | Design Identity / Flavor | Equipment (Weapon / Armor) | Signature Passive | Attribute Lean |
|------------|--------------------------|----------------------------|-------------------|----------------|
| **Warrior** | Balanced heavy combatant who anchors the front line. | Greatsword / Heavy Armor, all shield types | **Ironclad** – Reduces physical damage taken when adjacent to 2 or more enemies. | High HP, solid Defense, reliable physical power |
| **Axeman** | Brutal cleaver who trades safety for overwhelming force. | Axe / Medium-Heavy Armor, bucklers and small shields | **Momentum** – Restores Stamina when defeating a unit or hitting 2+ units with one attack. | High STR, high HP; lower Defense |
| **Swordsman** | Precision blade specialist focused on technique and critical strikes. | Sword / Medium Armor, bucklers and small shields | **Blade Tempo** – Landing a hit grants bonus Critical Rate on the following turn. | High DEX / Crit, good Speed |
| **Lancer** | Reach and armor-piercing specialist who controls space. | Polearm / Medium Armor | **Polearm Reach** – Bonus damage against targets 2+ tiles away. | High STR, good Movement; solid Defense |
| **Monk** | Unarmed martial artist who channels ki for self-buffs and rapid strikes. | Knuckles / Light Armor | **Flowing Ki** – Recovers extra Stamina when performing basic attacks or Guard. | High Speed, high DEX; moderate HP |
| **Thief** | High-mobility infiltrator who strikes from the shadows. | Dagger / Light Armor | **Shadowstep** – Bonus Evasion and flanking damage when attacking from side or rear. | High Speed, high Crit / Evasion; low Defense |
| **Archer** | Pure ranged marksman who dominates from distance. | Bow / Light-Medium Armor | **Hawkeye** – Bonus Accuracy and damage when attacking targets 2+ tiles away. | High DEX / Accuracy, good Speed |
| **Bard** | Battlefield performer who empowers allies and disrupts foes through song. | Instrument / Light Armor | **Resonant Pulse** – Adjacent allies recover a small amount of Stamina and Mana at the start of their turn. | Balanced support; high CHA |
| **Fire Mage** | Master of raw destructive flame and overwhelming heat. | Staff / Robe | **Kindling** – Fire spells have increased chance to inflict Burn. | High INT / Magic |
| **Water Mage** | Controller of flow, pressure, and the power of water itself. | Staff / Robe | **Tidal Flow** – Water spells apply Wet more reliably and ignore shallow water movement costs. | High INT / Magic |
| **Earth Mage** | Fortifier and controller who turns the ground into weapon and shield. | Staff / Robe | **Terra Firmness** – High resistance to Stun and movement-reducing effects. | High INT, solid CON |
| **Wind Mage** | Swift precision caster who manipulates speed and the air. | Staff / Robe | **Zephyr** – +1 Movement on the first turn of battle and elevated Evasion against ranged attacks. | High INT, high Speed |
| **Lightning Mage** | Fast, chaining striker who commands the power of storms. | Staff / Robe | **Conductive** – Lightning spells have increased Shock chance and deal bonus damage to Wet targets. | High INT, high Speed |
| **Verdant Mage** | Nature mage who commands growth, life, and the wild. | Staff / Robe | **Overgrowth** – Regen from Verdant spells is stronger; Poison lasts 1 turn longer. | High INT / Magic |
| **Ice Mage** | Control specialist who freezes, hardens, and dominates the battlefield with cold. | Staff / Robe | **Frostbite** – Ice spells inflict Chill more reliably; Chilled targets take slightly more physical damage. | High INT / Magic |
| **Priest** | Sole source of true Holy magic — healing, barriers, and radiant offense. | Book / Robe | **Grace of Light** – Healing and barrier skills gain bonus potency. | High FTH / Magic, solid support |
| **Shaman** | Sole source of true Dark magic — curses, life drain, and dread. | Book / Robe | **Dread Aura** – Adjacent enemies suffer reduced Accuracy and Resistance at the start of their turn. | High FTH / Magic, solid offensive support |

---

## 3. Promoted Classes

| Base Class | Path | Promoted Class | Design Identity / Flavor |
|------------|------|----------------|--------------------------|
| Warrior | Specialist | **Knight** | Ultimate heavy frontline wall and battlefield pillar. |
| Warrior | Elemental | **Rune Knight** | Warrior who fuses martial skill with permanent elemental attunement. |
| Warrior | Light | **Paladin** | Holy champion who protects allies while striking with radiant power. |
| Warrior | Dark | **Death Knight** | Dark-armored warrior who drains life and spreads dread. |
| Axeman | Specialist | **Berserker** | Unstoppable physical juggernaut fueled by rage and missing HP. |
| Axeman | Elemental | **Rune Reaver** | Cleaving axeman whose weapon carries permanent elemental power. |
| Axeman | Light | **Crusader** | Zealous axeman who heals allies through the damage they deal. |
| Axeman | Dark | **Doomreaver** | Blood-soaked reaver who harvests life and spreads fear. |
| Swordsman | Specialist | **Sword Saint** | Peak blade mastery and perfect technique. |
| Swordsman | Elemental | **Spellblade** | Swordsman who enchants the blade with permanent elemental power. |
| Swordsman | Light | **Justicar** | Holy blade who delivers judgment and protects the weak. |
| Swordsman | Dark | **Dreadblade** | Cursed swordsman who weakens foes and stacks Bleed. |
| Lancer | Specialist | **Dragoon** | Supreme reach and armor-piercing polearm mastery. |
| Lancer | Elemental | **Valkyrie** | Spear fighter who leaps with elemental force. |
| Lancer | Light | **Templar** | Faithful lancer who shields allies while charging into battle. |
| Lancer | Dark | **Reaper** | Death-bringing lancer who curses and executes the wounded. |
| Monk | Specialist | **Grandmaster** | Perfected body and absolute ki control. |
| Monk | Elemental | **Mystic** | Martial artist who strikes with the seven elements. |
| Monk | Light | **Ascetic** | Enlightened monk who heals through combat and purifies the self. |
| Monk | Dark | **Asura** | Wrathful fighter who channels dark ki and spreads Fear. |
| Thief | Specialist | **Rogue** | Master thief: unmatched stealth, speed, stealing, and opportunism. |
| Thief | Elemental | **Nightblade** | Shadow operative whose blades carry elemental power. |
| Thief | Light | **Inquisitor** | Holy hunter who silences and blinds heretics. |
| Thief | Dark | **Assassin** | Pure executioner who marks and eliminates targets from the shadows. |
| Archer | Specialist | **Sniper** | Ultimate long-range precision and battlefield control. |
| Archer | Elemental | **Arcane Archer** | Archer whose arrows carry permanent elemental force. |
| Archer | Light | **Arbiter** | Holy marksman who judges and rains radiant arrows. |
| Archer | Dark | **Hex Marksman** | Cursed archer who weakens and hexes from afar. |
| Bard | Specialist | **Virtuoso** | Master of song, performance, and battlefield influence. |
| Bard | Elemental | **Spellchanter** | Bard whose music imbues allies with elemental power. |
| Bard | Light | **Cantor** | Holy singer who heals and uplifts the entire party. |
| Bard | Dark | **Dirgesinger** | Singer of dread whose songs spread Fear and weaken foes. |
| Fire Mage | Specialist | **Pyromancer** | Absolute mastery of fire and pure destructive flame. |
| Water Mage | Specialist | **Hydromancer** | Absolute mastery of water, flow, and pressure. |
| Earth Mage | Specialist | **Geomancer** | Absolute mastery of earth, fortification, and seismic force. |
| Wind Mage | Specialist | **Aeromancer** | Absolute mastery of wind, speed, and precision. |
| Lightning Mage | Specialist | **Stormcaller** | Absolute mastery of lightning and the power of storms. |
| Verdant Mage | Specialist | **Druid** | Absolute mastery of nature, growth, and the wild. |
| Ice Mage | Specialist | **Cryomancer** | Absolute mastery of ice, cold, and absolute control. |
| Any Elemental Mage | Dual | **Archmage** | Innate ability to permanently wield two elements at the same time. The second element is chosen at promotion and becomes a permanent part of the character. |
| Priest | Specialist | **Sage** | Supreme holy magic, divine wisdom, and ultimate support. |
| Priest | Elemental | **Theurge** | Priest who keeps full Holy power and permanently binds one element (at 70% potency). |
| Shaman | Specialist | **Necromancer** | Apex of dark magic, curses, life drain, and the dead. |
| Shaman | Elemental | **Warlock** | Shaman who keeps full Dark power and permanently binds one element (at 70% potency). |

---

## 4. Subclasses

| Subclass | Category | Design Identity / Flavor | Signature Passive |
|----------|----------|--------------------------|-------------------|
| **Blacksmith** | Crafting | Forges and upgrades metal weapons and heavy armor. | Improved success rate and material efficiency when upgrading weapons and heavy armor. |
| **Carpenter** | Crafting | Constructs bows, staves, shields, and camp structures. | Bonus quality and reduced cost when crafting wooden or composite gear. |
| **Tailor** | Crafting | Crafts robes, light armor, cloaks, and utility garments. | Improved light armor and accessory crafting; better evasion gear. |
| **Jeweler** | Crafting | Cuts gemstones and crafts enchanted rings and amulets. | Higher chance of rare accessory outcomes and better gem yields. |
| **Enchanter** | Crafting | Applies temporary elemental or stat infusions to equipment. | Can apply short-duration elemental imbues to party gear at camp. |
| **Alchemist** | Consumables | Brews potions, bombs, and status tonics. | Increased potion potency and bomb crafting success. |
| **Herbalist** | Consumables | Harvests rare flora and prepares natural remedies. | Better herb gathering and stronger natural status remedies. |
| **Brewer** | Consumables | Distills specialty drinks with high-risk, high-reward effects. | Unique high-variance consumables with powerful temporary effects. |
| **Chef** | Provisions | Prepares meals that grant potent party-wide buffs. | Stronger and longer-lasting meal buffs for the entire party. |
| **Farmer** | Provisions | Cultivates crops and herbs for steady supply. | Steady passive generation of basic materials and food ingredients. |
| **Maid / Butler** | Provisions | Optimizes camp organization, morale, and stamina recovery. | Faster camp recovery and improved party morale. |
| **Miner** | Gathering | Extracts ores, crystals, and rare metals. | Higher yield and rare ore chance on mining dispatches. |
| **Fisher** | Gathering | Catches aquatic ingredients and finds sunken treasures. | Better fishing yields and chance of rare underwater items. |
| **Hunter** | Gathering | Tracks beasts, sets traps, and gathers provisions. | Improved hunting success and trap effectiveness. |
| **Scout** | Gathering | Reveals fog-of-war faster and reduces ambush rates. | Reduced ambush chance and faster map revelation on dispatches. |
| **Scribe** | Knowledge | Transcribes one-time-use skill scrolls, maps, and ancient texts, and binds Books (Priest and Shaman weapons). | Can create additional copies of owned scrolls and skill books. Cheaper Book crafting. |
| **Scholar** | Knowledge | Accelerates lore discovery, enemy analysis, and XP gain. | Bonus experience and improved enemy analysis rewards. |
| **Appraiser** | Knowledge | Identifies relics, values loot, and detects fakes. | Accurate identification of rare items and higher sell values. |
| **Merchant** | Commerce | Improves shop prices, bartering, and inventory capacity. | Better buy/sell prices and increased inventory slots. |
| **Gambler** | Commerce | Excels at games of chance and luck manipulation. | Improved luck-based rewards and gambling outcomes. |
| **Entertainer** | Commerce | Boosts party morale and earns gold in towns. | Passive gold income and morale boosts while in settlements. |
| **Diplomat** | Commerce | Unlocks peaceful routes, faction standing, and trade perks. | Better faction reputation gains and access to special deals. |
| **Tactician** | Command | Provides pre-battle formation and deployment bonuses. | Improved starting formation bonuses and deployment flexibility. |
| **Caretaker** | Command | Trains and manages mounts, pack animals, and companions. | Better mount performance and reduced upkeep for companions. |

---

**Notes**
- Equipment types and attribute leans for base classes are defined here as the current baseline.
- Subclass signature passives are defined here as the current baseline (previously OPEN).
- Archmage has the innate ability to permanently use two elements. The second element is chosen once at promotion and cannot be changed.
- Holy and Dark magic both scale primarily with **FTH**.
- Shields: only Warrior, Axeman, and Swordsman lines can equip shields. Warriors can use all shield types; Axemen and Swordsmen are limited to bucklers and small shields. Priest and Shaman are Book-only weapon lines and cannot equip shields or staves. Full equipment locks live in `Equipment_and_Consumables.md`.
- Attribute leans become numbers (High / Mid / Low growth per attribute, HP and DEF modifiers, Movement) in `Stat_System.md`.
- Only passives are listed in this document. All skills, resource costs, cooldowns, and detailed effects live in the Skill System document.