# Skill System

**Version:** 1.0 (Clean Tables)  
**Focus:** Resources, Spirit Pact, Status Effects, Skill Mastery, and all Skills.  
**Class structure lives in the Class System document.**

---

## Overview

Skills are the core of combat identity. Every unit has:

- **1 fixed Signature Skill** (unlocked at Level 1)
- **4 equippable Active Skill slots**
- Racial + Class passives (from the Class System)
- Equipment Reactions (from gear)

Skills cost **Stamina (STM)** or **Mana (MP)**.  
Cooldowns are measured in the skill owner's turns. A skill with cooldown N is unavailable for the next N of its owner's turns; its counter decreases at the end of each of those turns, including turns skipped due to a status, never on the turn when it was used. Cooldown 1 skips the owner's next turn and is ready on the following one.  
Heavy capstones may use **Charge: 1 Turn** (cast now, resolve at the start of the next turn).  
Once-per-battle skills reset after combat.

Mastery is gained by **using** skills (or Training Dispatch).  
Higher mastery improves accuracy and status chance of that school and unlocks Advanced Scrolls.

---

## 1. Resource System

### Resources

| Resource Type | Governing Domain | Usage & Recovery Rules |
|---------------|------------------|------------------------|
| **Health (HP)** | Survival | Reduced by attacks and damage-over-time. Restored by healing skills, potions, and camp rest. Reaching 0 HP triggers a **Death Countdown**. |
| **Stamina (STM)** | Physical & Martial | Spent on physical attacks, follow-ups, and martial techniques (including mages making staff strikes). Regenerates at the start of the unit’s turn. Bonus recovery on **Guard / Wait**. |
| **Mana (MP)** | Magic & Scrolls | Spent on spells, elemental techniques, and magical skills. Regenerates modestly each turn. Restored by items and certain abilities. |

> Physical units on Elemental / Light / Dark paths actively spend both STM and MP.

### Resource Pools

| Pool Type | Applies To | Max STM | Max MP |
|-----------|------------|---------|--------|
| **Physical** | Warrior, Axeman, Swordsman, Lancer, Monk, Thief, Archer (Specialist path) | 120 | 40 |
| **Support** | Bard (Specialist path) | 80 | 100 |
| **Caster** | All Elemental Mages (including Archmage), Priest, Shaman (including Theurge & Warlock) | 50 | 130 |
| **Path** | Any physical class (including Bard) on Elemental, Light, or Dark path | 100 | 90 |

---

## 2. Spirit Pact (Summon System)

Spirit Pacts are **not** independent units.  
A Spirit Pact is a **3-turn buff** on the summoner. After each skill the summoner uses (not Guard/Wait), the spirit **echoes** once at roughly 50% power.

- Only Elemental Mages can learn the Rank S Spirit Pact scroll of their element.
- Archmages keep the Spirit Pact of their **base** element.
- Priest and Shaman Elemental paths do **not** receive Spirit Pacts.
- Only one Spirit can be active. Summoning a new one replaces the current.
- Echoes cannot crit and cannot trigger further echoes or Equipment Reactions.
- The pact ends if the summoner is KO’d or the buff is removed.

| Spirit | Element | Flavor | Echo Effect |
|--------|---------|--------|-------------|
| **Salamander** | Fire | Living flame that hungers for more fire. | Fire splash on the target and adjacent tiles + Burn chance. |
| **Undine** | Water | Graceful water spirit that soothes and soaks. | Heals the lowest-HP ally in range and applies Wet to the target. |
| **Gnome** | Earth | Stoic earth spirit that hardens allies and shakes foes. | Damage-reduction buff on the nearest ally + small Stun chance on the target. |
| **Sylph** | Wind | Free-spirited wind that grants speed and blinds. | +1 Movement on the nearest ally and lowers the target’s Accuracy. |
| **Raiju** | Lightning | Restless storm spirit that leaps between enemies. | Bolt jumps from the target to 1 adjacent enemy + Shock chance. |
| **Dryad** | Verdant | Forest spirit of growth and venom. | Grants Regen to the nearest ally and Poison chance on the target. |
| **Rimewolf** | Ice | Cold predator that freezes and shields. | Ice shard on the target with Chill chance + small barrier on the nearest ally. |

---

## 3. Status Effects

| Status | Primary Source | Effect |
|--------|----------------|--------|
| **Burn** | Fire | Damage over time (Fire) at the end of each turn. |
| **Wet** | Water | Increases Lightning and Ice damage taken. |
| **Shock** | Lightning | Chance to delay or interrupt the next action/response. |
| **Chill** | Ice | Movement −1 and lower Evasion. |
| **Poison** | Verdant | Damage over time + reduced healing received. |
| **Blind** | Thief, Wind | Large Accuracy loss. |
| **Stun** | Physical / Impact | Skip next turn (interrupts charging spells). |
| **Bleed** | Blades, Axes | Damage when acting or moving. |
| **Silence** | Holy, Dark, Bard | Cannot use Mana skills (interrupts charging spells). |
| **Sleep** | Bard | Cannot act until damaged (interrupts charging spells). |
| **Fear** | Shaman, Dark | High chance to lose the action on turn start. |
| **Paralysis** | Wet + Shock | Hard disable (skips next turn). |
| **Freeze** | Wet + Chill | Hard disable. Target takes bonus physical damage. |

**Hard-disable immunity (per status):** hard disables are Stun, Sleep, Paralysis, and Freeze. When a unit recovers from one of them (it expires, is cleansed, or Sleep ends from damage), it is **immune to that same status for 2 turns**. It can still be hit by a *different* hard disable during that time, so chaining different disables to lock down a dangerous enemy is a valid strategy. Applies to all units.

*Boss and sub-boss resistance is defined in `NPC_System.md` §4. Status timing, counters, and Charge rules are in `Battle_System.md`.*

### Elemental Combo Interactions

- **Wet + Lightning** → Bonus Lightning damage + high chance of **Paralysis**
- **Wet + Ice** → Bonus Ice damage + high chance of **Freeze**
- **Burn + Water** → Extinguishes Burn
- **Wet + Fire** → Evaporates Wet
- **Burn + Wind** → Burn spreads to 1 adjacent unit

---

## 4. Skill Mastery

Every skill belongs to a **school**.

**Earning points (at the end of each battle, for each school the unit used):**

| Result in that battle | Points |
|-----------------------|--------|
| Used at least one skill of the school | +1 |
| Used skills of the school 3 or more times | +2 (maximum) |

- The cap is **+2 per school per battle**. This keeps progression predictable and prevents farming a single easy fight.
- A **Guild Training Dispatch** grants **+1 point** to a chosen school, so units that sat out of battle still progress.
- Only deployed units earn battle points. Path units earn points in two schools in the same battle.

Ranks improve **accuracy and status chance** of that school's skills and unlock the next Advanced Scroll.  
Mastery never increases damage.

| Rank | Points Needed | Bonus | Unlocks |
|------|---------------|-------|---------|
| **E** | 0 | None | Basic Skills |
| **D** | 10 | +3% accuracy / status chance | Advanced Scroll 1 |
| **C** | 25 | +6% | Advanced Scroll 2 |
| **B** | 45 | +9% | Advanced Scroll 3 |
| **A** | 70 | +12% | Advanced Scroll 4 |
| **S** | 100 | +15% | Advanced Scroll 5 (Capstone) |

**Pacing (design target):** a unit that uses its main school in every battle it is deployed in earns about 1.7 points per battle. That reaches D in about 6 battles, C in about 15, B in about 27, A in about 41, and S in about 59 (near the end of a 50–60 deployment campaign).

**Notes**
- Human (Versatile) needs 20% fewer points (D 8, C 20, B 36, A 56, S 80).
- Mastery carries through promotion.
- A rank only grants the *right* to learn the scroll. The scroll itself must still be obtained.

---

## 5. Skills

### Skill Slots

| Slot / Source | Capacity | Rules |
|---------------|----------|-------|
| **Signature Skill** | 1 (Fixed) | Unlocked at Level 1. Upgrades or transforms on promotion. |
| **Active Skill Slots** | 4 (Equippable) | Chosen from unlocked Basic, Advanced, Path, and Scroll skills. |
| **Racial Passive** | 1 (Innate) | From Race. |
| **Class Passive** | 1 (Innate) | From Base Class (kept after promotion). |
| **Equipment Reactions** | Gear-dependent | Automatic effects from equipped items. |

### Learning Progression

**Before Promotion (Levels 1–15)**

| Level | Unlock |
|-------|--------|
| 1 | Signature Skill |
| 2, 5, 9 | Basic Skills 1, 2, 3 |
| Mastery Rank D → S | Advanced Skills (Class Scrolls) |

**After Promotion (Levels 15–25)**

| Level | Specialist | Elemental / Light / Dark | Dual (Archmage) | Priest / Shaman Elemental |
|-------|------------|---------------------------|-----------------|---------------------------|
| 15 | Signature upgrades + Basics become Rank II | Signature becomes Hybrid | Signature becomes Twin Surge | Keeps class Signature |
| 16 | — | Kit skill 1 | 2nd element Basic 1 | Element Basic 1 |
| 18 | Exclusive 1 | Kit skill 2 | 2nd element Basic 2 | Element Basic 2 |
| 20 | — | Kit skill 3 | 2nd element Basic 3 | Element Basic 3 |
| 22 | Exclusive 2 (`1/Battle`) | Technique (`1/Battle`) | Elemental Convergence (`1/Battle`) | — |

---

### Base Class Skills

Each base class has:  
**1 Signature** (Lv 1) + **3 Basic Skills** (Lv 2 / 5 / 9) + **5 Advanced Skills** (Scrolls gated by Mastery Rank).

#### Physical Classes

**Warrior**  
- **Signature: War Cry** – Raises self Attack and forces nearby enemies to target the Warrior for 3 turns.  
- **Basic 1: Heavy Cleave** – Powerful single-target overhead strike.  
- **Basic 2: Shield Slam** – Bash an adjacent foe with high chance to Stun.  
- **Basic 3: Whirlwind** – Spinning attack that hits every adjacent enemy.  
- **Advanced**  
  - **Sunder Armor (D)** – Heavy blow that lowers the target’s Defense for 2 turns.  
  - **Taunting Roar (C)** – Forces nearby enemies to attack the Warrior for 2 turns.  
  - **Bastion (B)** – Raises Defense of self and adjacent allies for 2 turns.  
  - **Unstoppable (A)** – Cleanses debuffs and grants brief debuff immunity.  
  - **Cataclysm (S, 1/Battle)** – Devastating smash that also damages adjacent foes.

**Axeman**  
- **Signature: Reckless Swing** – Heavy strike with bonus damage, but lowers own Defense for 1 turn.  
- **Basic 1: Hewing Arc** – Wide frontal arc that hits up to 3 adjacent tiles.  
- **Basic 2: Maim** – Chop that reduces Movement and has a chance to inflict Bleed.  
- **Basic 3: Hurl Axe** – Throws a hand axe up to 3 tiles away.  
- **Advanced**  
  - **Rend Plate (D)** – Armor-breaking chop that sharply lowers Defense for 2 turns.  
  - **Bloodied Fury (C)** – Attack rises in proportion to missing HP for 3 turns.  
  - **Shoulder Charge (B)** – Charges up to 3 tiles and slams the target (damage scales with distance moved).  
  - **Rampage (A)** – Three rapid chops split among adjacent enemies.  
  - **Executioner's Fall (S, 1/Battle)** – Massive overhead blow that ignores part of Defense and deals bonus damage to low-HP targets.

**Swordsman**  
- **Signature: Keen Edge** – Precise slash with elevated Critical Rate.  
- **Basic 1: Twin Fang** – Two rapid strikes on a single target.  
- **Basic 2: Pommel Strike** – Close-range hilt blow with a chance to Stun.  
- **Basic 3: Iai Slash** – High-accuracy draw cut that rewards good positioning.  
- **Advanced**  
  - **Counter-Tempo (D)** – Stance that counter-attacks when a melee hit is evaded (1 turn).  
  - **Arterial Cut (C)** – High-crit strike that inflicts Bleed.  
  - **Mirage Step (B)** – Creates an afterimage that delivers a bonus follow-up slash.  
  - **Nullify Guard (A)** – Thrust that ignores Evasion and barriers.  
  - **Four-Fold Edge (S, 1/Battle)** – Four escalating slashes on one target.

**Lancer**  
- **Signature: Vanguard Jab** – Extended-reach thrust that ignores a portion of the target’s Defense.  
- **Basic 1: Crescent Sweep** – Cleaves enemies in a 2-tile line or arc.  
- **Basic 2: Aegis Brace** – Plants the polearm to raise Defense and resist Stun until next turn.  
- **Basic 3: Skyward Vault** – Leaps over terrain and units to strike a mid-range tile.  
- **Advanced**  
  - **Skewer (D)** – Pierces through an enemy to hit the tile directly behind them.  
  - **Hamstring (C)** – Low strike that immobilizes the target for 2 turns.  
  - **Phalanx Breaker (B)** – Smashes through a 3-tile line and lowers Defense.  
  - **Dragoon's Descent (A)** – High-impact leaping strike that ignores terrain penalties.  
  - **Mercy Stroke (S, 1/Battle)** – Finisher that deals massive damage to targets below 50% HP.

**Monk**  
- **Signature: Inner Focus** – Raises self Attack and Speed for 3 turns.  
- **Basic 1: Palm Thrust** – Martial strike that lowers the target’s Defense for 1 turn.  
- **Basic 2: Flurry of Blows** – Three rapid unarmed strikes on one enemy.  
- **Basic 3: Chakra Breath** – Restores moderate HP and cleanses one minor debuff.  
- **Advanced**  
  - **Meridian Strike (D)** – Disrupts the target’s flow, inflicting Silence or Speed reduction.  
  - **Wave Fist (C)** – Projects ki in a 3-tile ranged line.  
  - **Diamond Body (B)** – Hardens the body, raising Defense and reflecting melee damage.  
  - **Purifying Mantra (A)** – Restores substantial HP and removes all negative statuses.  
  - **Asura Fist (S, 1/Battle)** – Devastating strike that bypasses 50% of enemy Defense.

**Thief**  
- **Signature: Steal** – Quick strike that attempts to steal gold or an unequipped item.  
- **Basic 1: Backstab** – High-crit strike when attacking from the side or rear.  
- **Basic 2: Dirt Toss** – Feint that lowers the target’s Accuracy for 2 turns.  
- **Basic 3: Smoke Vial** – Creates a small cloud that lowers enemy Accuracy in a cross area.  
- **Advanced**  
  - **Sleight of Hand (D)** – Steals from a target up to 2 tiles away with higher success rate.  
  - **Vanish (C)** – Enters stealth for 1 turn (untargetable by single-target attacks).  
  - **Ambush (B)** – Heavy damage against enemies that have not yet acted this round.  
  - **Blinding Haze (A)** – Inflicts Blind across a medium area.  
  - **Lethality (S, 1/Battle)** – Ruthless rear/flank execution with a massive critical multiplier.

**Archer**  
- **Signature: Hunter's Mark** – Marks a target for 3 turns; all allies deal bonus damage to it.  
- **Basic 1: Deadeye** – High-accuracy long-range shot.  
- **Basic 2: Arrow Volley** – Rains arrows across a small target area.  
- **Basic 3: Crippling Shot** – Pins the target’s leg, reducing Movement by 2 for 1 turn.  
- **Advanced**  
  - **Longshot (D)** – Fires an arrow +2 tiles beyond normal bow range.  
  - **Suppressing Hail (C)** – Damages a cluster and lowers their Accuracy.  
  - **Intercept (B)** – Overwatch stance that fires a counter-shot when an adjacent ally is attacked.  
  - **Arrow Storm (A)** – Wide-area barrage dealing heavy physical damage.  
  - **Sure Strike (S, 1/Battle)** – Unerring shot that cannot miss and is a guaranteed Critical Hit.

**Bard**  
- **Signature: Battle Hymn** – Raises Attack of all allies within 2 tiles for 2 turns.  
- **Basic 1: Dissonant Chord** – Sonic strike with a chance to inflict Silence.  
- **Basic 2: Soothing Ballad** – Grants 2 turns of HP regeneration to an ally.  
- **Basic 3: Lullaby** – Mesmerizing tune with a chance to inflict Sleep.  
- **Advanced**  
  - **War March (D)** – Boosts Attack and Speed of allies in a medium radius.  
  - **Shatter Note (C)** – Piercing tone that strips 1 buff and risks Silence.  
  - **Mana Refrain (B)** – Restores Mana to nearby allies.  
  - **Heroic Verse (A)** – Significantly boosts all core stats of one ally for 2 turns.  
  - **Grand Finale (S, 1/Battle)** – Area sonic burst whose damage scales with active allied buffs.

#### Holy & Dark

**Priest**  
- **Signature: Mend** – Restores moderate HP to self or one ally.  
- **Basic 1: Radiant Smite** – Holy bolt that deals bonus damage to Undead and Dark foes.  
- **Basic 2: Ward of Faith** – Raises target’s Defense and Magic Resistance for 2 turns.  
- **Basic 3: Purify** – Cleanses common status ailments from one unit.  
- **Advanced**  
  - **Divine Mend (D)** – Potent single-target restoration.  
  - **Aegis Sanctuary (C)** – Grants a damage-absorbing barrier and status resistance.  
  - **Holy Nova (B)** – Burst of radiant light that damages enemies around the target point.  
  - **Mass Benediction (A)** – Heals all allies in a medium area and removes 1 debuff.  
  - **Miracle (S, 1/Battle)** – Revives one fallen ally (even after Death Countdown) on an adjacent tile with 50% HP.

**Shaman**  
- **Signature: Hex** – Curses an enemy, lowering Attack and Defense for 3 turns.  
- **Basic 1: Shadow Bolt** – Concentrated dark magic projectile.  
- **Basic 2: Nosferatu** – Drains life force from an enemy and restores HP to the caster.  
- **Basic 3: Terrify** – Nightmarish vision with a high chance to inflict Fear.  
- **Advanced**  
  - **Void Spike (D)** – Heavy dark magic that ignores a portion of Magic Resistance.  
  - **Wither (C)** – Severely weakens target Attack and Movement for 2 turns.  
  - **Soul Siphon (B)** – High-potency life drain that also restores minor Mana.  
  - **Nightmare Wave (A)** – Area shadow pulse that risks Fear on multiple foes.  
  - **Blood Pact (S, 1/Battle)** – Links vitality with an enemy for 2 turns; damage taken is partially shared.

#### Elemental Mages

**Fire Mage**  
- **Signature: Cinder Bolt** – Fast single-target flame with Burn chance.  
- **Basic 1: Fireball** – Explosive sphere that hits a small area.  
- **Basic 2: Pyroclasm** – Scorching wave in a line that lowers Defense.  
- **Basic 3: Flashpoint** – Detonates an active Burn for heavy bonus Fire damage.  
- **Advanced**  
  - **Hellfire Lance (D)** – Focused beam of white-hot flame with high Burn chance.  
  - **Cauterize (C)** – Deals Fire damage to an enemy, or removes Freeze/Chill from an ally.  
  - **Inferno Ring (B)** – Blasts surrounding tiles and lowers enemy Defense.  
  - **Volcanic Burst (A)** – Large-area Fire bombardment.  
  - **Summon Salamander (S)** – Spirit Pact with Salamander for 3 turns.

**Water Mage**  
- **Signature: Hydro Jet** – High-pressure water stream with Wet chance.  
- **Basic 1: Tidal Surge** – Sweeping wave that hits a small area and applies Wet.  
- **Basic 2: Mist Veil** – Water barrier that absorbs damage.  
- **Basic 3: Riptide** – Damages a target, applies Wet, and lowers Movement.  
- **Advanced**  
  - **Brine Piercer (D)** – Focused water jet with high Wet application.  
  - **Soothing Current (C)** – Restores HP and grants a light barrier to an ally.  
  - **Maelstrom (B)** – Area whirlpool that damages, applies Wet, and lowers Movement.  
  - **Deluge (A)** – Wide-area torrent that soaks all units hit with Wet.  
  - **Summon Undine (S)** – Spirit Pact with Undine for 3 turns.

**Earth Mage**  
- **Signature: Stone Shard** – Heavy earthen projectile.  
- **Basic 1: Tremor** – Shakes a small area, damaging foes and lowering Evasion.  
- **Basic 2: Stone Skin** – Hardens self or an ally, significantly boosting Defense.  
- **Basic 3: Fissure** – Cracks the earth in a 3-tile line, reducing enemy Movement.  
- **Advanced**  
  - **Crag Drop (D)** – Drops a massive boulder with a chance to Stun.  
  - **Earthen Bulwark (C)** – Grants high Defense and flat physical damage reduction.  
  - **Quake (B)** – Heavy radial shockwave that damages all grounded foes nearby.  
  - **Obsidian Spire (A)** – Erupts jagged stone beneath one target for severe damage.  
  - **Summon Gnome (S)** – Spirit Pact with Gnome for 3 turns.

**Wind Mage**  
- **Signature: Gale Cutter** – Razor-thin wind blade with high Accuracy.  
- **Basic 1: Cyclone** – Swirling vortex that damages a small cluster and lowers Evasion.  
- **Basic 2: Tailwind** – Boosts Speed and Movement of self or an ally for 2 turns.  
- **Basic 3: Staggering Gust** – Concentrated gust that lowers Speed and Evasion.  
- **Advanced**  
  - **Sonic Blade (D)** – High-speed wind strike with elevated Critical Rate.  
  - **Zephyr Chorus (C)** – Grants Speed boost to all allies in a medium radius.  
  - **Updraft (B)** – Area gale that damages enemies and lowers their Evasion.  
  - **Tempest (A)** – Large storm cell dealing heavy Wind damage and lowering Accuracy.  
  - **Summon Sylph (S)** – Spirit Pact with Sylph for 3 turns.

**Lightning Mage**  
- **Signature: Arc Bolt** – High-speed lightning strike that jumps to 1 adjacent enemy.  
- **Basic 1: Static Burst** – Small-area burst of electricity with Shock chance.  
- **Basic 2: Voltaic Ward** – Charged aura; attackers that hit the target risk Shock.  
- **Basic 3: Bolt Line** – Lightning lance that strikes every unit in a 3-tile line.  
- **Advanced**  
  - **Overload (D)** – Heavy single-target bolt with high Shock chance.  
  - **Charge Mark (C)** – Marks an enemy so the next Lightning hit chains to 2 more foes.  
  - **Chain Lightning (B)** – Bolt that jumps through up to 3 enemies with decreasing damage.  
  - **Thunderbolt Storm (A)** – Calls chain lightning across a medium area with high Shock potential.  
  - **Summon Raiju (S)** – Spirit Pact with Raiju for 3 turns.

**Verdant Mage**  
- **Signature: Thorn Lash** – Whip of thorns that may inflict Poison.  
- **Basic 1: Root Snare** – Roots a target, reducing its Movement to 0 for 1 turn.  
- **Basic 2: Verdant Bloom** – Grants Regen to an ally for 3 turns.  
- **Basic 3: Spore Cloud** – Small-area spores with Poison chance that also lower Accuracy.  
- **Advanced**  
  - **Venomous Barb (D)** – Heavy single-target strike with guaranteed Poison.  
  - **Lifebloom (C)** – Restores moderate HP to an ally and cleanses Poison.  
  - **Strangling Vines (B)** – Entangles up to 3 enemies in a line, lowering Movement.  
  - **Wild Growth (A)** – Heals allies in a medium radius and grants them Regen.  
  - **Summon Dryad (S)** – Spirit Pact with Dryad for 3 turns.

**Ice Mage**  
- **Signature: Frost Needle** – Fast ice shard with Chill chance.  
- **Basic 1: Icicle Rain** – Small-area shards with Chill chance.  
- **Basic 2: Frost Barrier** – Barrier that absorbs damage; attackers risk Chill.  
- **Basic 3: Brittle Touch** – Close-range strike that lowers Defense and risks Chill.  
- **Advanced**  
  - **Glacier Spike (D)** – Heavy single-target ice lance with high Chill chance.  
  - **Cold Snap (C)** – Deals bonus damage to a Chilled target and extends Chill.  
  - **Deep Freeze (B)** – Freezes a Wet target solid (or applies Chill to a dry target).  
  - **Blizzard (A)** – Wide-area snowfall dealing heavy Ice damage and applying Chill.  
  - **Summon Rimewolf (S)** – Spirit Pact with Rimewolf for 3 turns.

---

### Specialist Path Skills

At Level 15 the Signature upgrades and the three Basic Skills become **Rank II** (+20% power + one rider).  
Exclusive 1 unlocks at Level 18. Exclusive 2 (`1/Battle`) unlocks at Level 22.

| Specialist Class | Upgraded Signature | Exclusive 1 | Exclusive 2 (`1/Battle`) |
|------------------|--------------------|-------------|--------------------------|
| **Knight** | **Warlord's Roar** – Large Attack boost + wide-area provoke | **Colossus Smash** – Heavy strike that also hits adjacent foes | **Indomitable** – Huge Defense surge + immunity to Stun for 3 turns |
| **Berserker** | **Blood Rage** – Attack & Speed rise with missing HP | **Savage Whirl** – Spinning strike around the Berserker that applies Bleed | **Undying Rage** – Survives a lethal hit once at 1 HP, then surges Attack |
| **Sword Saint** | **Blade Trance** – High Crit Rate + free follow-up slash on crits | **Flash Draw** – Priority strike that acts before enemy counters | **Cloudcutter** – Counters every physical attack for 2 turns |
| **Dragoon** | **Armor Rend** – Thrust that ignores 50% of target Defense | **Gale Sweep** – Wide cross or line sweep that lowers Evasion | **Guardian Wall** – Raises nearby ally Defense and intercepts adjacent attacks |
| **Grandmaster** | **Inner Awakening** – Raises Attack, Defense, and Movement | **Shockwave Palm** – Area ki burst that strips 1 enemy buff | **Nirvana** – Full HP & Stamina restore + full status cleanse |
| **Rogue** | **Mug** – High damage + guaranteed steal of items or gold | **Shadow Execution** – Severe flank/rear damage + Silence | **Phantom Veil** – Untargetable for 1 turn + massive Evasion boost |
| **Sniper** | **Death Mark** – Marked target takes heavy bonus damage & crit rate | **Rail Arrow** – Pierces through a line of up to 3 enemies | **Judgment Rain** – Massive long-range bombardment + Slow |
| **Virtuoso** | **Sovereign Anthem** – Strong Attack & Evasion buff across a wide area | **Requiem of Ruin** – Heavy sonic area damage + high Silence chance | **Aria of Renewal** – Strong party regen that cleanses 1 debuff per turn |
| **Sage** | **Salvation** – Potent heal + protective barrier on target | **Divine Mirror** – Barrier that reflects 50% of magic damage taken | **Judgment Light** (`Charge: 1 Turn`) – Devastating Holy pillar + Silence |
| **Necromancer** | **Abyssal Curse** – Severely lowers Attack, Defense, and Movement | **Soul Harvest** – Heavy life drain that restores substantial Mana | **Army of the Dead** (`Charge: 1 Turn`) – Wide-area dark eruption + Fear & Slow |
| **Pyromancer** | **Solar Flare** – High single-target Fire damage + guaranteed Burn | **Chain Combustion** – Area Fire blast that detonates all active Burns | **Inferno Cataclysm** (`Charge: 1 Turn`) – Colossal Fire explosion across a wide area |
| **Hydromancer** | **Abyssal Jet** – Heavy Water damage + guaranteed Wet | **Tidal Prison** – Area torrent that applies Wet and lowers Movement | **Tidal Wave** (`Charge: 1 Turn`) – Colossal wave that damages, applies Wet, and heals allies |
| **Geomancer** | **Meteorite** – Crushing Earth impact with high Stun chance | **Tectonic Shift** – Massive area quake that reduces Movement & Defense | **Worldbreaker** (`Charge: 1 Turn`) – Colossal quake with massive damage + Stun chance |
| **Aeromancer** | **Gale Piercer** – Unerring Wind strike with high Critical Rate | **Hurricane** – Wide vortex that damages enemies and inflicts Blind | **Eye of the Storm** – Allies in a wide radius gain +2 Movement & Evasion for 3 turns |
| **Stormcaller** | **Thunderlord's Strike** – Heavy Lightning + guaranteed Shock | **Storm Surge** – Area lightning that chains and triggers Paralysis on Wet targets | **Heaven's Wrath** (`Charge: 1 Turn`) – Colossal lightning that chains to every other enemy |
| **Druid** | **Wrath of the Wild** – Heavy Nature damage + guaranteed Poison | **Entwining Grove** – Area vines that root enemies and apply Poison | **World Tree's Blessing** – Heals all allies, grants Regen, cleanses Poison, and Poisons enemies |
| **Cryomancer** | **Glacial Lance** – Heavy Ice damage + guaranteed Chill | **Absolute Zero** – Area freeze that applies Chill (and Freeze on Wet targets) | **Eternal Winter** (`Charge: 1 Turn`) – Wide-area blizzard that applies Chill to every enemy |

---

### Elemental Path (Physical Classes)

At promotion the unit chooses a **permanent Attunement** (one of the 7 elements).  
Attuned element = full strength. Other elements can still be imbued at 70% potency.

**Shared Kit**

| Skill | Effect |
|-------|--------|
| **Elemental Bolt** | Single-target bolt of the Attuned element that also applies its status |
| **Elemental Ward** | 2-turn protective ward shaped by the chosen element |
| **Imbue** | Temporarily imbues the equipped weapon with an element for 3 turns |

**Hybrid Signatures & Techniques**

| Class | Hybrid Signature | Hybrid Technique (`1/Battle`) |
|-------|------------------|-------------------------------|
| **Rune Knight** | **Runic Guard** – Shield strike that also grants the Rune Knight an Attuned ward | **Rune Bulwark** – Marks allies with Attuned barriers that absorb damage and retaliate |
| **Rune Reaver** | **Elemental Cleave** – Arc strike across 3 tiles that applies the Attuned status | **Runic Rampage** – Three imbued chops that each apply the Attuned status |
| **Spellblade** | **Arcane Edge** – Enchants the blade with the Attuned element and applies its status | **Elemental Flurry** – Three rapid strikes of the Attuned element |
| **Valkyrie** | **Stormlance** – Imbued thrust with +1 reach and the Attuned status | **Skyward Judgment** – Leaping spear strike on a 2×2 area that bursts with the element |
| **Mystic** | **Elemental Palm** – Palm strike with the Attuned status and high Accuracy | **Heptad Barrage** – Seven rapid strikes, one per element (Attuned at full power) |
| **Nightblade** | **Umbral Edge** – Flank strike with bonus damage and the Attuned status | **Shadowflare Assassination** – Flank-only heavy strike that detonates the target’s elemental status |
| **Arcane Archer** | **Elemental Arrow** – Long-range shot of the Attuned element | **Prismatic Volley** – Arrow volley over an area; each arrow carries a different element |
| **Spellchanter** | **Elemental Verse** – Song that imbues nearby allies’ weapons with the Attuned element | **Symphony of Elements** – Allies’ next attacks deal bonus Attuned damage and apply its status |

---

### Light Path (Physical Classes)

**Shared Kit**

| Skill | Effect |
|-------|--------|
| **Radiant Strike** | Weapon strike infused with holy light (bonus damage vs Undead and Dark) |
| **Blessing** | Raises an ally’s Attack and Defense slightly for 2 turns |
| **Lay Hands** | Restores a small amount of HP to an adjacent ally |

**Hybrid Signatures & Techniques**

| Class | Hybrid Signature | Hybrid Technique (`1/Battle`) |
|-------|------------------|-------------------------------|
| **Paladin** | **Aegis Oath** – Radiant strike that also grants a protective barrier to self or an adjacent ally | **Vow of Sanctuary** – Restores moderate HP to adjacent allies and redirects 50% of damage they take |
| **Crusader** | **Zealous Cleave** – Arc strike that heals adjacent allies for a portion of damage dealt | **Crusade** – Heavy arc strike; allies in a medium radius gain Attack for 2 turns |
| **Justicar** | **Justice Edge** – Holy slash with bonus damage vs Undead/Dark and a small self barrier on hit | **Verdict** – Execution strike that deals massive damage to enemies that attacked an ally this round |
| **Templar** | **Lance of Faith** – Line thrust that damages the target and shields the nearest ally | **Sacred Charge** – Rushes 4 tiles in a line, damaging enemies and blessing allies beside the path |
| **Ascetic** | **Radiant Palm** – Palm strike that heals the Ascetic for a portion of damage dealt | **Enlightened Flow** – Restores HP & Stamina, cleanses all debuffs, and raises Attack |
| **Inquisitor** | **Binding Strike** – Flank-bonus strike with a high Silence chance | **Trial by Light** – Flank strike that inflicts Blind + Silence and deals bonus damage to marked targets |
| **Arbiter** | **Judgment Shot** – Long-range holy shot with bonus damage to marked targets | **Radiant Rain** – Area holy arrows that damage enemies and heal allies in a smaller inner area |
| **Cantor** | **Hymn of Mending** – Song that heals adjacent allies and grants Regen | **Choir of Dawn** – Party-wide healing and a cleanse across a wide area |

---

### Dark Path (Physical Classes)

**Shared Kit**

| Skill | Effect |
|-------|--------|
| **Siphon Strike** | Weapon strike that heals the user for a portion of the damage dealt |
| **Dread Brand** | Curses an enemy, lowering its Defense for 2 turns |
| **Unnerve** | Chilling presence with a chance to inflict Fear |

**Hybrid Signatures & Techniques**

| Class | Hybrid Signature | Hybrid Technique (`1/Battle`) |
|-------|------------------|-------------------------------|
| **Death Knight** | **Soul Rend** – Heavy strike that drains HP into the Death Knight | **Dread Presence** – Enemies in a medium radius lose Attack and risk Fear; the Death Knight heals per enemy affected |
| **Doomreaver** | **Blood Chop** – Chop that applies Bleed and heals the Doomreaver | **Harvest of Doom** – Sweep across all adjacent enemies that heals for damage dealt and risks Fear |
| **Dreadblade** | **Hexed Edge** – Slash that lowers target Defense and applies Bleed | **Thousand Cuts** – Multi-hit flurry whose Bleed stacks on each strike |
| **Reaper** | **Reaping Hook** – Hooking slash that curses the target, lowering Attack and Movement | **Grim Harvest** – Execution strike against targets below 40% HP that also restores Mana |
| **Asura** | **Wrathful Palm** – Palm strike with a Fear chance | **Asura's Wrath** – Flurry of dark ki strikes on all adjacent enemies |
| **Assassin** | **Shadow Kill** – Flank strike with a large execution bonus against wounded targets | **Death's Mark** – Marks a target for 2 turns; the next flank strike on it deals massive damage |
| **Hex Marksman** | **Hexing Arrow** – Long-range shot that lowers target Attack and Defense | **Curse Barrage** – Area cursed arrows that apply Hex effects to every enemy hit |
| **Dirgesinger** | **Dirge of Dread** – Song with a Fear chance that lowers Attack of enemies in a small area | **Funeral March** – Area dark sonic damage with Fear and a Movement penalty |

---

### Dual Path – Archmage

- Permanently chooses a **second element** at promotion.
- Gains the second element’s 3 Basic Skills.
- Keeps the base element’s Advanced Scrolls and Spirit Pact.
- Does **not** gain the second element’s Advanced Scrolls or Specialist Exclusives.

| Skill | Effect |
|-------|--------|
| **Twin Surge** (Signature) | A bolt that blends both elements and applies both statuses at reduced chance each |
| **Elemental Convergence** (`1/Battle`, `Charge: 1 Turn`) | Area burst of both elements that applies both statuses and triggers elemental reactions |

---

### Priest / Shaman Elemental Path

- **Theurge** (Priest) and **Warlock** (Shaman) keep their own Holy / Dark skills at full strength.
- Permanently bind **one element** at promotion.
- Gain that element’s Basic Skills and Advanced Scrolls at **70% potency**.
- Do **not** receive the element’s Specialist Exclusives or Spirit Pact.

---

### General Skills

Learned from General Scrolls. Level-gated. No mastery points.

| Skill | Req Lv | Effect |
|-------|--------|--------|
| **First Aid** | 4 | Restores a small amount of HP to self or adjacent ally |
| **Sharpen Focus** | 5 | Raises Accuracy and Critical Rate for 3 turns |
| **Brace Impact** | 6 | Temporarily boosts Defense and Status Resistance |
| **Fleet Foot** | 7 | Increases Movement by 1 for 2 turns |
| **Field Medic** | 8 | Boosts healing item potency; can use potions on adjacent allies |
| **Analyze** | 9 | Reveals enemy stats, affinities, resistances, and reaction gear |
| **Second Wind** | 10 | Restores moderate HP and Stamina when below 50% HP (`1/Battle`) |
| **Last Stand** | 12 | When below 30% HP, surges Attack and Defense for 2 turns (`1/Battle`) |

---

## 6. Skill Books & Scrolls

All scrolls and skill books are **one-time use** (consumed on learn).  
There is **no learning cap** per unit. Only the 4 active slots limit what is brought into battle.

| Type | Who Can Learn | Gating | Consumption & Cap | Sources |
|------|---------------|--------|-------------------|---------|
| **General Scrolls** | Any class | Character level | One-time use, no cap | Shops, drops, quests, Scribe |
| **Class Scrolls** | Units of that class school | Mastery Rank D–S | One-time use, no cap | Shops, mini-boss/boss drops, Scribe |
| **Path Scrolls / Skill Books** | Matching base class / class line | Class affinity + chapter progress | One-time use, no cap | Rare drops, bosses, quests, Scribe |

**Scribe** subclass can transcribe extra copies of owned scrolls so multiple units can learn rare techniques.

---

**Document Status:** Aligned with `Class_System.md`. Mastery rebalanced. All per-skill costs, cooldowns, and power values live in `Skill_Values.md`.