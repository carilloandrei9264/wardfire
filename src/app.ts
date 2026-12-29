import chapterOneData from "./data/ch01.json";
import chapterTwoData from "./data/ch02.json";
import chapterThreeData from "./data/ch03.json";
import chapterFourData from "./data/ch04.json";
import chapterFiveData from "./data/ch05.json";
import chapterSixData from "./data/ch06.json";
import chapterSevenData from "./data/ch07.json";
import chapterEightData from "./data/ch08.json";
import mechanicsLabData from "./data/m3-mechanics-lab.json";
import {
  derivePlayerCombatStats,
  getCombatTerrainBonuses,
  getTerrainMovementCost,
  getTerrainAccuracyPenalty,
  getTerrainHealPercent,
} from "./engine/combat";
import {
  formatCompendiumId,
  formatCompendiumNumber,
  getCompendiumBestiary,
  getCompendiumClasses,
  getCompendiumEquipment,
  getCompendiumSubclasses,
  getDefeatedBestiaryEntryIds,
  getPromotionEntryId,
  type CompendiumClass,
  type CompendiumEnemy,
  type CompendiumEquipment,
  type CompendiumPromotion,
  type CompendiumSkill,
  type CompendiumSubclass,
} from "./engine/compendium";
import {
  mergeCompendiumDiscoveries,
  readGlobalCompendiumDiscoveries,
  writeGlobalCompendiumDiscoveries,
  type CompendiumDiscoveries,
} from "./engine/compendium-state";
import { parseChapterMap, type ChapterMap, type GridPosition, type PlayerUnit, type TerrainCode } from "./engine/map";
import {
  buyGuildItem,
  buyGuildEquipment,
  buyGuildMaterial,
  buyGuildSettlementDeal,
  buyCityMerchantOffer,
  acceptGuildQuest,
  claimCityFestival,
  CODEX_TAGS,
  canEquipGuildEquipment,
  CONSUMABLE_RECIPES,
  craftGuildConsumable,
  craftGuildEquipment,
  craftGuildPotion,
  createGuildState,
  FIELD_CAMP_SUPPORT_SLOTS,
  equipGuildItem,
  completeGuildBattle,
  chooseGuildCampaignRoute,
  EQUIPMENT,
  EQUIPMENT_PASSIVE_DESCRIPTIONS,
  EQUIPMENT_RECIPES,
  GUILD_REGIONS,
  getGuildMaterialSellPrice,
  getGuildPlayerProgressForBattle,
  getGuildRank,
  getGuildSettlementDeal,
  getGuildSettlementStanding,
  getGuildShopDiscountPercent,
  getGuildShopPrice,
  GUILD_RECRUITMENT_FEE,
  hasGuildSettlementBonusStock,
  hireCityRecruitCandidate,
  openGuildCurios,
  promoteGuildUnit,
  LIMITED_MATERIAL_SHOP_STOCK,
  LIMITED_CONSUMABLE_SHOP_STOCK,
  MATERIAL_SHOP_STOCK,
  isGuildRareConsumableShopOpen,
  recoverWoundedGuildUnit,
  sellGuildMaterial,
  sellGuildCurios,
  removeGuildMember,
  setSquadMember,
  setGuildCampSupportMember,
  prepareCityServices,
  transferGuildSupply,
  setGuildQuestRegion,
  startGuildDispatch,
  travelGuildToLocation,
  type GuildRegion,
  type GuildBattleRewards,
  type GuildUnit,
} from "./engine/guild";
import {
  BACKGROUND_TRAITS,
  GUILD_SUBCLASSES,
  PERSONALITY_TRAITS,
  PLAYER_CLASSES,
  PLAYER_RACES,
  type PlayerClassId,
  type PlayerRaceId,
} from "./engine/character-catalog";
import { getCharacterPreviewUrl, getClassEmblemUrl } from "./render/assets";
import {
  getPromotionOptions,
  isPromotionElement,
  isPromotionPath,
  PROMOTION_ELEMENTS,
  PROMOTION_LEVEL,
} from "./engine/promotions";
import { getGuildQuestById } from "./engine/guild-quests";
import {
  FULL_CAMPAIGN_NODES,
  SIDE_MISSION_NODES,
  getFullCampaignProgress,
  createCampaignChapterMap,
  createSideMissionMap,
  isCampaignNodeUnlocked,
  ROUTE_SPLITS,
} from "./engine/campaign";
import {
  canTravelToWorldLocation,
  getWorldLocation,
  isCityLocationId,
  isWorldLocationUnlocked,
  getWorldLocationForRegion,
  WORLD_LOCATIONS,
  type WorldLocationId,
} from "./engine/world-map";
import { getRegionWeather } from "./engine/regions";
import {
  activatePlayerUnit,
  basicAttack,
  createSliceBattleState,
  finishEnemyPhase,
  getEnemyTurnOrder,
  getEnemyRangePreview,
  getEnemyThreatTiles,
  getEffectiveSpeed,
  getFogTiles,
  getPendingChargeTiles,
  getVisibleEnemies,
  getBattleItemSummary,
  getBattleInventory,
  getPlayerSkillCatalog,
  getPlayerAttackTargets,
  getPlayerItemCleansableStatuses,
  getPlayerItemTargets,
  getPlayerRangePreview,
  getPlayerSkills,
  getPlayerSkillTargets,
  getReachablePlayerTiles,
  guardPlayer,
  movePlayer,
  previewEnemyCounter,
  previewPlayerAttack,
  previewPlayerSkill,
  prepareEnemyPhase,
  resolveEnemyTurn,
  usePlayerItem,
  usePlayerSkill,
  undoPlayerMovement,
  waitPlayer,
  type ActionReport,
  type SliceBattleState,
  type SliceEnemy,
  type SlicePlayer,
  type StatusType,
  type TargetOption,
} from "./engine/slice-battle";
import {
  deleteBattleSave,
  deleteSaveSlot,
  copySaveSlot,
  loadBattle,
  loadGuild,
  loadLatestBattle,
  listSaveSlots,
  saveBattleAndGuild,
  saveBattle,
  saveGuild,
  SAVE_SLOT_IDS,
  type SaveSlotId,
  type SaveSlotSummary,
} from "./engine/save";
import { BattleMapView } from "./render/battle-map";
import type { ZoomLevel } from "./render/camera";

type InteractionMode = "inspect" | "move" | "attack" | "skill" | "item";

const chapterOne = parseChapterMap(chapterOneData);
const chapterMaps = [
  chapterOne,
  parseChapterMap(chapterTwoData),
  parseChapterMap(chapterThreeData),
  parseChapterMap(chapterFourData),
  parseChapterMap(chapterFiveData),
  parseChapterMap(chapterSixData),
  parseChapterMap(chapterSevenData),
  parseChapterMap(chapterEightData),
  parseChapterMap(mechanicsLabData),
  ...FULL_CAMPAIGN_NODES
    .filter((node) => node.chapterNumber >= 9)
    .map(createCampaignChapterMap),
  ...SIDE_MISSION_NODES.map(createSideMissionMap),
];
const chapterById = new Map(chapterMaps.map((map) => [map.id, map]));
const FIELD_GUIDE_TOPICS = [
  {
    id: "battle-basics",
    title: "Battle Basics",
    intro: "The essentials for reading the field and taking a turn.",
    entries: [
      {
        heading: "Select a unit",
        text: "Select an ally to see movement and actions. Blue tiles are reachable; red tiles show basic-attack reach. Choose a blue tile to move, or choose an action to stay put.",
      },
      {
        heading: "Choose an action",
        text: "Use Attack, Skills, Item, Defend, or Wait. Check the target preview and damage forecast before committing.",
      },
      {
        heading: "Inspect the field",
        text: "Hover over terrain for a preview, click an enemy to inspect its threat range, or right-click a unit or tile for details. Field Options pauses the battle.",
      },
      {
        heading: "Move the map",
        text: "Drag to pan, scroll to zoom, or use Fit map to show the full battlefield.",
      },
    ],
  },
  {
    id: "turns-actions",
    title: "Turn Flow & Actions",
    intro: "A battle alternates between your Player Phase and the Enemy Phase.",
    entries: [
      {
        heading: "Player Phase",
        text: "Activate allies individually. Each living ally can move once, then take one main action; movement is optional but must happen before the main action.",
      },
      {
        heading: "Main actions",
        text: "Attack, Skills, Item, Defend, and Wait use the unit's main action and end its activation. Wait also prepares a counter if an enemy enters weapon range.",
      },
      {
        heading: "End Phase Early",
        text: "This ends your remaining opportunities for the phase and starts the Enemy Phase. Enemies then act according to their speed.",
      },
      {
        heading: "Turn start",
        text: "On later turns, STM and MP regenerate when the unit first activates. Defend or Wait boosts the unit's next activation's regeneration.",
      },
    ],
  },
  {
    id: "movement-terrain",
    title: "Movement & Terrain",
    intro: "Movement range depends on the unit's movement stat and the cost of each tile along its route.",
    entries: [
      {
        heading: "Tile costs",
        text: "Plains and deployment tiles cost 1 movement. Forest and Rough terrain cost 2. Walls and mountains are impassable.",
      },
      {
        heading: "Forest cover",
        text: "A target in Forest is 15% harder to hit from 2 or more tiles away. This reduces attacker accuracy; it does not add evasion.",
      },
      {
        heading: "Rough terrain and forts",
        text: "Rough terrain grants +10% defense. Forts grant +20% defense and heal 10% of maximum HP when a unit activates there.",
      },
      {
        heading: "Mountains",
        text: "Mountains cannot be crossed or entered and provide no combat bonus. Look for bridges and other passages around them.",
      },
      {
        heading: "Plan the route",
        text: "Movement previews show legal destinations. Units, walls, and mountains block routes; the displayed movement cost must fit within the unit's movement.",
      },
      {
        heading: "Weather",
        text: "Weather depends on the region and appears above the field. Rain starts units Wet for 3 turns; Sandstorm lowers all accuracy by 10%; Night limits sight to 3 tiles and lowers accuracy by 10% beyond 1 tile.",
      },
    ],
  },
  {
    id: "combat-forecast",
    title: "Attacks & Combat Forecast",
    intro: "Positioning, range, accuracy, and defense all affect whether an attack lands and how much damage it deals.",
    entries: [
      {
        heading: "Check range",
        text: "Melee basic attacks reach 1 tile. Ranged basic attacks reach 2–3 tiles and cannot hit adjacent targets. Skills use their own listed range.",
      },
      {
        heading: "Read the forecast",
        text: "The forecast shows hit chance, critical chance, and expected damage. Hit chance is based on attacker Accuracy versus target Evasion and is capped between 20% and 100%.",
      },
      {
        heading: "Use cover",
        text: "Rough terrain and Forts increase defense. A Forest target is harder to hit from 2 or more tiles away. Terrain effects appear in tile details and attack forecasts.",
      },
      {
        heading: "Automatic facing",
        text: "Units face the direction they move or the target they attack. You do not need to turn units manually; approach an enemy from behind or the side to gain angle bonuses.",
      },
      {
        heading: "Preview before confirming",
        text: "Review the forecast and target list before committing an attack or skill; using it ends the acting unit's turn.",
      },
    ],
  },
  {
    id: "skills-resources",
    title: "Skills, Resources & Items",
    intro: "Every ability has its own costs, range, target rules, and availability.",
    entries: [
      {
        heading: "STM and MP",
        text: "Skills may cost Stamina (STM), Mana (MP), or both. A unit's class determines its resource pool and regeneration; resources recover when that unit activates.",
      },
      {
        heading: "Skill availability",
        text: "Skills unlock as a unit gains class levels. Cooldowns count down on the owner's turns, and some skills have a limited number of uses per battle.",
      },
      {
        heading: "Items",
        text: "Using an item consumes the unit's main action and one inventory item. Items can have specific target types and ranges; for example, Phoenix Down targets a fallen ally.",
      },
      {
        heading: "Silence",
        text: "Silence prevents skills that cost MP. Check the skill list for the reason an ability is unavailable.",
      },
    ],
  },
  {
    id: "status-fallen",
    title: "Status Effects & Fallen Units",
    intro: "Statuses can deal damage, restore health, interrupt abilities, or limit a unit's actions.",
    entries: [
      {
        heading: "Damage and healing over time",
        text: "Burn, Poison, and Bleed deal damage over time. Regen restores HP over time. Their durations and effects are shown in the unit details.",
      },
      {
        heading: "Action restrictions",
        text: "Stun, Sleep, Paralysis, and Freeze prevent a unit from taking its turn. Shock and Fear can block its main action, although it may still move.",
      },
      {
        heading: "Fallen allies",
        text: "At 0 HP, an ally falls and starts a four-Enemy-Phase countdown. Revive it before the countdown expires or it becomes defeated and wounded; Phoenix Down can target fallen allies.",
      },
      {
        heading: "Cleanse effects",
        text: "Remedies and other cleansing items remove only the statuses listed in their descriptions. Inspect an item before using it.",
      },
    ],
  },
  {
    id: "objectives-hazards",
    title: "Objectives & Battle Conditions",
    intro: "Read the objective before moving: not every battle is won by defeating every enemy.",
    entries: [
      {
        heading: "Rout",
        text: "Defeat all enemies, including any scheduled reinforcements.",
      },
      {
        heading: "Seize",
        text: "Move a living ally onto the marked objective tile and end that ally's activation there.",
      },
      {
        heading: "Survive",
        text: "Keep at least one ally alive through the required number of turns.",
      },
      {
        heading: "Defeat the boss",
        text: "Defeat the marked target; other enemies do not have to be cleared unless the objective says otherwise.",
      },
      {
        heading: "Waves, fog, and ambushes",
        text: "Reinforcements arrive on their scheduled turn. Fog limits enemy visibility, and an ambush can give enemies the opening phase.",
      },
    ],
  },
  {
    id: "guild-progression",
    title: "Guild, Progression & Saves",
    intro: "Your guild roster and campaign progress are managed outside the tactical field.",
    entries: [
      {
        heading: "Class growth",
        text: "Battle progress grants experience and raises unit levels. Skills become available at their listed class levels.",
      },
      {
        heading: "Promotion",
        text: "A unit can choose one promotion at level 15. Some paths also require choosing an element; the promotion screen lists the available paths.",
      },
      {
        heading: "Equipment",
        text: "Owned equipment must be equipped from the Guild Hall. Class compatibility is enforced, and a unit can carry up to three accessories.",
      },
      {
        heading: "Save slots",
        text: "Campaigns are stored in separate save slots. The save manager lets you load, copy, restart, or erase slot data. Compendium discoveries are shared across slots.",
      },
    ],
  },
] as const;
type FieldGuideTopicId = (typeof FIELD_GUIDE_TOPICS)[number]["id"];
const PLAYER_MOVE_STEP_MS = 140;
const PLAYER_ACTION_DELAY_MS = 300;
const PHASE_START_DELAY_MS = 500;
const PHASE_NOTICE_DURATION_MS = 1200;
const PHASE_NOTICE_FADE_MS = 180;
const ENEMY_MOVE_STEP_MS = 220;
const ENEMY_ACTION_DELAY_MS = 400;

const TERRAIN_NAMES: Record<TerrainCode, string> = {
  ".": "Plain",
  F: "Forest",
  R: "Rough",
  f: "Fort",
  "#": "Wall",
  M: "Mountain",
  P: "Deployment",
};

function isTerrainCode(value: string): value is TerrainCode {
  return Object.hasOwn(TERRAIN_NAMES, value);
}

export function mountApp(root: HTMLElement): void {
  let activeMap = chapterOne;
  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar" aria-label="Current battle">
        <div class="battle-context">
          <div class="chapter-heading">
            <p class="eyebrow" data-chapter-number>CHAPTER 01</p>
            <h1 data-chapter-title>${chapterOne.title}</h1>
            <select data-chapter-select aria-label="Internal battle selection" hidden></select>
          </div>
          <span class="battle-context__separator" aria-hidden="true">·</span>
          <span class="battle-context__region" data-region>WHISPERING FOREST</span>
          <span class="battle-context__separator" aria-hidden="true">·</span>
          <h2 class="battle-context__objective" data-objective-title>Rout all enemies</h2>
          <span class="objective-note" data-objective-note></span>
        </div>
        <div class="turn-controls">
          <span data-turn-label class="turn-label turn-label--player">TURN 1 · PLAYER PHASE</span>
          <span class="weather-label" data-weather-label>WEATHER · CLEAR</span>
          <button type="button" class="phase-button phase-button--primary" data-action="end-phase">
            End Phase Early
          </button>
          <div class="battle-log-control">
            <button
              class="battle-log-toggle"
              type="button"
              data-action="toggle-log"
              aria-controls="battle-log-panel"
              aria-expanded="false"
            >
              Battle Log
            </button>
            <section
              class="battle-log-panel"
              id="battle-log-panel"
              data-battle-log-panel
              aria-label="Battle log"
              hidden
            >
              <div class="battle-log-panel__header">
                <p class="eyebrow">BATTLE LOG</p>
                <p class="battle-log-note" data-save-status role="status" aria-live="polite">
                  Autosave initializing…
                </p>
              </div>
              <button class="battle-log-close" type="button" data-action="toggle-log" aria-label="Close battle log">×</button>
              <ol data-battle-log aria-live="polite"></ol>
            </section>
          </div>
        </div>
      </header>

      <section class="squad-strip" aria-label="Your squad">
        <div class="squad-strip__label">
          <p class="eyebrow">YOUR SQUAD</p>
          <span class="count-pill" data-squad-count>0</span>
        </div>
        <ul class="unit-list" data-unit-list></ul>
      </section>
      <section class="battle-layout" aria-label="Battle">
        <section class="map-panel" aria-label="Tactical map">
          <div class="map-toolbar">
            <div class="map-label">
              <span class="map-live-dot"></span>
              <span>FIELD MAP</span>
              <span class="map-size" data-map-size>${chapterOne.width} × ${chapterOne.height}</span>
            </div>
            <div class="camera-controls" aria-label="Map camera controls">
              <button type="button" data-camera="out" aria-label="Zoom out">−</button>
              <span data-zoom-level aria-live="polite">4×</span>
              <button type="button" data-camera="in" aria-label="Zoom in">+</button>
              <button type="button" data-camera="reset" aria-label="Fit the complete map in view" aria-keyshortcuts="F" title="Fit map (F)">Fit map</button>
              <button type="button" data-camera="center" aria-label="Center on selected unit" aria-keyshortcuts="C" title="Center on selected unit (C)" disabled>Center</button>
            </div>
            <div class="map-tools" aria-label="Map tools">
              <button type="button" data-action="enemy-threat" aria-pressed="false">Enemy Threat</button>
              <button type="button" data-action="field-options">Field Options</button>
              <button type="button" data-action="toggle-minimap" aria-pressed="true" title="Show or hide the minimap">Minimap</button>
              <button type="button" class="help-toggle" data-action="toggle-help" aria-label="Show control help" aria-keyshortcuts="?" title="Control help (?)">?</button>
              <details class="map-extras-disclosure">
                <summary aria-label="More map information">More</summary>
                <div class="map-extras-panel">
                  <details class="map-legend-disclosure">
                    <summary>Legend</summary>
                    <div class="legend">
                      <p class="eyebrow">MAP KEY</p>
                      <ul>
                        <li><span class="overlay-swatch overlay-swatch--move"></span>Move · blue dot</li>
                        <li><span class="overlay-swatch overlay-swatch--attack"></span>Attack · red X</li>
                        <li><span class="overlay-swatch overlay-swatch--threat"></span>Threat · hatch</li>
                        <li><span class="overlay-swatch overlay-swatch--selected"></span>Selected · bright edge</li>
                        <li><span class="terrain-swatch terrain-swatch--plain"></span>Plain</li>
                        <li><span class="terrain-swatch terrain-swatch--forest"></span>Forest</li>
                        <li><span class="terrain-swatch terrain-swatch--rough"></span>Rough</li>
                        <li><span class="terrain-swatch terrain-swatch--fort"></span>Fort</li>
                        <li><span class="terrain-swatch terrain-swatch--wall"></span>Wall</li>
                        <li><span class="terrain-swatch terrain-swatch--mountain"></span>Mountain</li>
                        <li><span class="terrain-swatch terrain-swatch--deploy"></span>Deployment</li>
                        <li><span class="terrain-swatch terrain-swatch--fog"></span>Fog</li>
                        <li><span class="terrain-swatch terrain-swatch--charge"></span>Charge</li>
                        <li><span class="terrain-swatch terrain-swatch--goal"></span>Seize goal</li>
                      </ul>
                    </div>
                  </details>
                  <details class="inventory-disclosure">
                    <summary>Battle supplies</summary>
                    <section class="inventory-panel" data-inventory></section>
                  </details>
                </div>
              </details>
            </div>
            <div class="battle-feedback-row">
              <span data-context-hint>Choose an ally or action.</span>
              <span class="battle-ticker" data-battle-ticker aria-live="polite" aria-atomic="true"></span>
            </div>
          </div>
          <div class="canvas-viewport">
            <p class="sr-only" id="battle-map-instructions">
              Keyboard controls: arrow keys or W A S D to pan, plus and minus to zoom, F to fit, C to center,
              R for details, Enter or Space to confirm a selected target, and Escape to cancel or deselect.
            </p>
            <canvas
              data-battle-map
              tabindex="0"
              role="application"
              aria-describedby="battle-map-instructions"
              aria-keyshortcuts="W A S D ArrowUp ArrowDown ArrowLeft ArrowRight + - F C R Enter Space Escape"
              aria-label="Interactive tactical map. Select an ally to act or an enemy to preview its movement and attack range. Hover for previews, press R or right-click for details. Drag to pan; use the mouse wheel to zoom."
            ></canvas>
            <div class="phase-banner" data-phase-banner role="status" aria-live="polite" aria-atomic="true" hidden>
              <strong data-phase-copy></strong>
            </div>
            <section class="map-inspector" data-map-inspector hidden aria-label="Map inspection"></section>
            <section class="forecast-panel map-forecast" data-forecast aria-live="polite" hidden></section>
            <button class="map-minimap" type="button" data-minimap-control aria-label="Minimap; click to center the map">
              <canvas data-minimap width="192" height="96" aria-hidden="true"></canvas>
            </button>
            <div class="map-compass" aria-hidden="true"><span>N</span><i></i></div>
          </div>
          <div class="map-footer">
            <span data-map-status role="status" aria-live="polite">Loading map artwork…</span>
          </div>
        </section>
        <section class="battle-actions-dock" data-battle-actions aria-label="Selected unit actions" hidden>
          <section class="unit-detail" data-unit-detail aria-live="polite"></section>
          <div class="action-menu" data-action-menu>
            <button type="button" data-action="begin-attack" data-hotkey="1" aria-keyshortcuts="1" disabled><kbd>1</kbd> Attack</button>
            <details class="action-disclosure" data-action-details="skills">
              <summary aria-keyshortcuts="2"><kbd>2</kbd> Skills</summary>
              <div class="skill-list" data-skill-list></div>
            </details>
            <button type="button" data-action="guard" data-hotkey="3" aria-keyshortcuts="3" disabled><kbd>3</kbd> Defend</button>
            <details class="action-disclosure" data-action-details="items">
              <summary aria-keyshortcuts="4"><kbd>4</kbd> Item</summary>
              <div class="item-list" data-item-list></div>
            </details>
            <button type="button" data-action="wait" data-hotkey="5" aria-keyshortcuts="5" disabled><kbd>5</kbd> Wait</button>
            <button type="button" data-action="undo-movement" data-hotkey="6" aria-keyshortcuts="6" disabled><kbd>6</kbd> Undo move</button>
            <button type="button" data-action="cancel" disabled>Cancel targeting</button>
          </div>
        </section>
      </section>

      <dialog class="outcome-dialog" data-outcome-dialog aria-labelledby="outcome-title"></dialog>
      <main class="app-page-view guild-page-view" data-page-view="guild" aria-labelledby="guild-title" hidden>
        <button type="button" class="guild-page-back" data-action="close-guild">← Return to city</button>
        <div data-guild-content></div>
      </main>
      <main class="app-page-view world-map-page-view" data-page-view="world-map" aria-labelledby="world-map-title" hidden>
        <button type="button" class="app-page-back" data-action="close-world-map">← Return to field</button>
        <div data-world-map-content></div>
      </main>
      <main class="app-page-view game-menu-page-view" data-page-view="game-menu" aria-labelledby="game-menu-title" hidden>
        <div data-game-menu-content></div>
      </main>
      <main class="app-page-view campaign-detail-page-view" data-page-view="campaign-detail" aria-labelledby="campaign-detail-title" hidden>
        <button type="button" class="app-page-back" data-action="close-campaign-detail">← Back to world map</button>
        <div data-campaign-detail-content></div>
      </main>
      <dialog class="info-dialog" data-info-dialog aria-labelledby="info-dialog-title">
        <button type="button" class="info-dialog__close" data-action="close-info" aria-label="Close details">×</button>
        <div data-info-content></div>
      </dialog>
      <dialog class="action-confirm-dialog" data-phase-confirm aria-labelledby="phase-confirm-title" aria-describedby="phase-confirm-copy">
        <p class="eyebrow">END PLAYER PHASE</p>
        <h2 id="phase-confirm-title">Some units are still ready</h2>
        <p id="phase-confirm-copy" data-phase-confirm-copy></p>
        <div class="action-confirm-dialog__buttons">
          <button type="button" class="action-confirm-dialog__secondary" data-action="cancel-end-phase">Keep acting</button>
          <button type="button" class="action-confirm-dialog__primary" data-action="confirm-end-phase">End phase</button>
        </div>
      </dialog>
      <dialog class="controls-help-dialog" data-controls-help aria-labelledby="controls-help-title">
        <button type="button" class="info-dialog__close" data-action="close-help" aria-label="Close control help">×</button>
        <p class="eyebrow">BATTLEFIELD CONTROLS</p>
        <h2 id="controls-help-title">Quick controls</h2>
        <dl>
          <div><dt>Pan</dt><dd>WASD / arrow keys, or drag the map; one-finger drag on touch</dd></div>
          <div><dt>Zoom</dt><dd>Mouse wheel, + / −, or pinch</dd></div>
          <div><dt>Fit / center</dt><dd>F or double-click empty map fits; C centers on your unit</dd></div>
          <div><dt>Choose unit</dt><dd>Tab to a squad member; Enter or Space selects</dd></div>
          <div><dt>Confirm / cancel</dt><dd>Enter or Space confirms a selected target; Esc cancels targeting or deselects</dd></div>
          <div><dt>Actions</dt><dd>1 Attack · 2 Skills · 3 Defend · 4 Item · 5 Wait · 6 Undo</dd></div>
          <div><dt>Details</dt><dd>R or right-click; long-press on touch</dd></div>
          <div><dt>Minimap</dt><dd>Toggle with the map toolbar; click a tile to jump there</dd></div>
        </dl>
      </dialog>
      <footer class="page-footer">
        <span>WARDFIRE · STANDALONE BATTLE PROTOTYPE</span>
        <span>M7 · FULL CAMPAIGN PROTOTYPE</span>
      </footer>
    </div>
  `;

  function requireElement<T extends Element>(selector: string): T {
    const element = root.querySelector<T>(selector);
    if (!element) {
      throw new Error(`The battle interface is missing "${selector}".`);
    }
    return element;
  }

  const canvas = requireElement<HTMLCanvasElement>("[data-battle-map]");
  const mapStatus = requireElement<HTMLElement>("[data-map-status]");
  const zoomLevel = requireElement<HTMLElement>("[data-zoom-level]");
  const centerCameraButton = requireElement<HTMLButtonElement>('[data-camera="center"]');
  const turnLabel = requireElement<HTMLElement>("[data-turn-label]");
  const weatherLabel = requireElement<HTMLElement>("[data-weather-label]");
  const phaseBanner = requireElement<HTMLElement>("[data-phase-banner]");
  const phaseCopy = requireElement<HTMLElement>("[data-phase-copy]");
  const chapterNumber = requireElement<HTMLElement>("[data-chapter-number]");
  const chapterTitle = requireElement<HTMLElement>("[data-chapter-title]");
  const chapterSelect = requireElement<HTMLSelectElement>("[data-chapter-select]");
  chapterSelect.innerHTML = chapterMaps.map((map) =>
    `<option value="${escapeHtml(map.id)}">${escapeHtml(map.title)}</option>`,
  ).join("");
  const regionLabel = requireElement<HTMLElement>("[data-region]");
  const objectiveTitle = requireElement<HTMLElement>("[data-objective-title]");
  const objectiveNote = requireElement<HTMLElement>("[data-objective-note]");
  const mapSizeLabel = requireElement<HTMLElement>("[data-map-size]");
  const unitList = requireElement<HTMLElement>("[data-unit-list]");
  const squadCount = requireElement<HTMLElement>("[data-squad-count]");
  const unitDetail = requireElement<HTMLElement>("[data-unit-detail]");
  const battleActions = requireElement<HTMLElement>("[data-battle-actions]");
  battleActions.querySelectorAll<HTMLDetailsElement>("[data-action-details]").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (details.open) {
        battleActions.querySelectorAll<HTMLDetailsElement>("[data-action-details]").forEach((other) => {
          if (other !== details) other.open = false;
        });
      }
    });
  });
  const skillList = requireElement<HTMLElement>("[data-skill-list]");
  const itemList = requireElement<HTMLElement>("[data-item-list]");
  const forecastPanel = requireElement<HTMLElement>("[data-forecast]");
  const inventoryPanel = requireElement<HTMLElement>("[data-inventory]");
  const mapInspector = requireElement<HTMLElement>("[data-map-inspector]");
  const minimapCanvas = requireElement<HTMLCanvasElement>("[data-minimap]");
  const minimapButton = requireElement<HTMLButtonElement>("[data-minimap-control]");
  const minimapToggle = requireElement<HTMLButtonElement>('[data-action="toggle-minimap"]');
  const minimapContext = minimapCanvas.getContext("2d");
  if (!minimapContext) {
    throw new Error("This browser could not create a minimap canvas context.");
  }
  const minimapRenderer = minimapContext;
  const contextHint = requireElement<HTMLElement>("[data-context-hint]");
  const battleTicker = requireElement<HTMLElement>("[data-battle-ticker]");
  const battleLog = requireElement<HTMLOListElement>("[data-battle-log]");
  const battleLogPanel = requireElement<HTMLElement>("[data-battle-log-panel]");
  const battleLogToggle = requireElement<HTMLButtonElement>('[data-action="toggle-log"]');
  const saveStatus = requireElement<HTMLElement>("[data-save-status]");
  const outcomeDialog = requireElement<HTMLDialogElement>("[data-outcome-dialog]");
  const infoDialog = requireElement<HTMLDialogElement>("[data-info-dialog]");
  const phaseConfirmDialog = requireElement<HTMLDialogElement>("[data-phase-confirm]");
  const phaseConfirmCopy = requireElement<HTMLElement>("[data-phase-confirm-copy]");
  const controlsHelpDialog = requireElement<HTMLDialogElement>("[data-controls-help]");
  const infoContent = requireElement<HTMLElement>("[data-info-content]");
  const guildPageView = requireElement<HTMLElement>('[data-page-view="guild"]');
  const guildContent = requireElement<HTMLElement>("[data-guild-content]");
  const worldMapContent = requireElement<HTMLElement>("[data-world-map-content]");
  const gameMenuContent = requireElement<HTMLElement>("[data-game-menu-content]");
  const campaignDetailContent = requireElement<HTMLElement>("[data-campaign-detail-content]");
  const appShell = requireElement<HTMLElement>(".app-shell");
  outcomeDialog.addEventListener("cancel", (event) => event.preventDefault());
  const phaseButton = requireElement<HTMLButtonElement>('[data-action="end-phase"]');

  const initialRoster: GuildUnit[] = chapterOne.playerUnits.map((unit, index) => ({
    id: unit.id,
    name: unit.name,
    race: unit.race,
    classId: unit.classId,
    className: unit.className,
    level: unit.level,
    experience: 0,
    masteryPoints: 0,
    charisma: derivePlayerCombatStats(unit).charisma,
    subclass: ["Blacksmith", "Scout", "Herbalist", "Alchemist"][index] ?? "Caretaker",
    state: "idle",
    equipment: [],
  }));
  let guildState = createGuildState(initialRoster);
  let guildSaveQueue = Promise.resolve();
  let selectedWorldLocationId: WorldLocationId = guildState.currentLocationId;
  let worldMapView: "map" | "city" | "adventure" | "camp" | "event" = "map";
  let guildViewMode: "hall" | "adventure-shop" = "hall";
  let guildHallSection: "roster" | "inventory" | "crafting" | "dispatch" = "roster";
  let selectedGuildUnitId: string | null = null;
  let guildRosterSearch = "";
  type AppPage = "guild" | "world-map" | "game-menu" | "campaign-detail";
  let activePage: AppPage | null = null;
  let worldMapReturnPage: AppPage | null = null;
  function getInitialSaveSlot(): SaveSlotId {
    try {
      const savedSlot = window.localStorage.getItem("wardfire-active-save-slot");
      return SAVE_SLOT_IDS.find((slot) => slot === savedSlot) ?? "slot-1";
    } catch (error: unknown) {
      console.error("Wardfire could not read the selected save slot.", error);
      return "slot-1";
    }
  }
  function rememberSaveSlot(slot: SaveSlotId): void {
    activeSaveSlot = slot;
    try {
      window.localStorage.setItem("wardfire-active-save-slot", slot);
    } catch (error: unknown) {
      console.error("Wardfire could not remember the selected save slot.", error);
    }
  }
  type GameMenuPage = "title" | "home" | "modes" | "skirmish" | "saves" | "copy-confirm" | "erase-confirm" | "save-confirm" | "restart-confirm" | "options" | "tutorial" | "settings" | "character-create" | "extras" | "compendium";
  type SaveManagerMode = "manage" | "copy" | "erase" | "new-game";
  let activeSaveSlot: SaveSlotId = getInitialSaveSlot();
  let selectedSaveSlot: SaveSlotId = activeSaveSlot;
  let copySourceSaveSlot: SaveSlotId = activeSaveSlot;
  let saveSlotSummaries: SaveSlotSummary[] = [];
  let saveManagerMode: SaveManagerMode = "manage";
  let selectedGameMode: "campaign" | "skirmish" | "events" = "campaign";
  let selectedFieldGuideTopic: FieldGuideTopicId = "battle-basics";
  let gameMenuIntent: "play" | "new-game" = "play";
  let saveDataReady = false;
  let hasExistingCampaign = false;
  let activeGuildRegion: GuildRegion = chapterOne.region ?? "whispering-forest";

  function guildBattleMap(map: ChapterMap): ChapterMap {
    if (map.id === "m3-mechanics-lab") return map;
    const selected = new Set(guildState.squadIds);
    const rosterById = new Map(guildState.roster.map((unit) => [unit.id, unit]));
    const existingUnits: PlayerUnit[] = map.playerUnits
      .filter((unit) =>
        selected.has(unit.id) &&
        rosterById.get(unit.id)?.state !== "wounded" &&
        rosterById.get(unit.id)?.state !== "on-dispatch",
      )
      .map((unit) => {
        const guildUnit = rosterById.get(unit.id);
        if (!guildUnit) return unit;
        const equipment = guildUnit.equipment.map((id) => EQUIPMENT.find((item) => item.id === id)).filter((item) => item !== undefined);
        return {
          ...unit,
          name: guildUnit.name,
          classId: guildUnit.classId,
          className: guildUnit.className,
          ...(guildUnit.promotion ? { promotion: guildUnit.promotion } : {}),
          level: guildUnit.level,
          equipmentAttackBonus: equipment.reduce((total, item) => total + item.attackBonus, 0),
          equipmentDefenseBonus: equipment.reduce((total, item) => total + item.defenseBonus, 0),
          equipmentMagicBonus: equipment.reduce((total, item) => total + item.magicBonus, 0),
          equipmentFaithPowerBonus: equipment.reduce((total, item) => total + (item.faithPowerBonus ?? 0), 0),
          equipmentMagicResistanceBonus: equipment.reduce((total, item) => total + (item.magicResistanceBonus ?? 0), 0),
          equipmentAccuracyBonus: equipment.reduce((total, item) => total + (item.accuracyBonus ?? 0), 0),
          equipmentCritRateBonus: equipment.reduce((total, item) => total + (item.critRateBonus ?? 0), 0),
          equipmentEvasionBonus: equipment.reduce((total, item) => total + (item.evasionBonus ?? 0), 0),
          equipmentPassiveIds: equipment.flatMap((item) =>
            item.passiveId ? [item.passiveId] : [],
          ),
        };
      });
    const occupied = new Set(existingUnits.map((unit) => `${unit.position.x},${unit.position.y}`));
    map.enemies.forEach((enemy) => occupied.add(`${enemy.position.x},${enemy.position.y}`));
    const playerUnits = [...existingUnits];
    const existingIds = new Set(existingUnits.map((unit) => unit.id));

    for (const unitId of guildState.squadIds) {
      if (existingIds.has(unitId)) continue;
      const guildUnit = rosterById.get(unitId);
      if (!guildUnit || guildUnit.state === "wounded" || guildUnit.state === "on-dispatch") continue;

      const freePositions: { x: number; y: number; terrain: TerrainCode }[] = [];
      for (let y = 0; y < map.height; y += 1) {
        for (let x = 0; x < map.width; x += 1) {
          const terrain = map.grid[y]?.[x];
          if (
            isTerrainCode(terrain) &&
            terrain !== "#" &&
            terrain !== "M" &&
            !occupied.has(`${x},${y}`)
          ) {
            freePositions.push({ x, y, terrain });
          }
        }
      }
      const deploymentPosition =
        freePositions.find((position) => position.terrain === "P") ??
        freePositions.find((position) => position.y >= map.height - 4);
      if (!deploymentPosition) continue;

      const equipment = guildUnit.equipment
        .map((id) => EQUIPMENT.find((item) => item.id === id))
        .filter((item) => item !== undefined);
      occupied.add(`${deploymentPosition.x},${deploymentPosition.y}`);
      playerUnits.push({
        id: guildUnit.id,
        name: guildUnit.name,
        race: guildUnit.race,
        classId: guildUnit.classId,
        className: guildUnit.className,
        ...(guildUnit.promotion ? { promotion: guildUnit.promotion } : {}),
        level: guildUnit.level,
        position: deploymentPosition,
        equipmentAttackBonus: equipment.reduce((total, item) => total + item.attackBonus, 0),
        equipmentDefenseBonus: equipment.reduce((total, item) => total + item.defenseBonus, 0),
        equipmentMagicBonus: equipment.reduce((total, item) => total + item.magicBonus, 0),
        equipmentFaithPowerBonus: equipment.reduce((total, item) => total + (item.faithPowerBonus ?? 0), 0),
        equipmentMagicResistanceBonus: equipment.reduce((total, item) => total + (item.magicResistanceBonus ?? 0), 0),
        equipmentAccuracyBonus: equipment.reduce((total, item) => total + (item.accuracyBonus ?? 0), 0),
        equipmentCritRateBonus: equipment.reduce((total, item) => total + (item.critRateBonus ?? 0), 0),
        equipmentEvasionBonus: equipment.reduce((total, item) => total + (item.evasionBonus ?? 0), 0),
        equipmentPassiveIds: equipment.flatMap((item) =>
          item.passiveId ? [item.passiveId] : [],
        ),
      });
    }
    return { ...map, playerUnits };
  }

  function createGuildBattleState(map: ChapterMap): SliceBattleState {
    if (map.id === "m3-mechanics-lab") {
      return createSliceBattleState(map);
    }
    const region = map.region ?? "whispering-forest";
    const reconRegion = guildState.reconBattles[region] > 0 ? region : undefined;
    const battleMap = guildBattleMap(map);
    if (reconRegion) battleMap.fog = false;
    return createSliceBattleState(battleMap, {
      inventory: guildState.carriedSupplies,
      gold: guildState.gold,
      morale: guildState.morale,
      reconRegion,
      weather: battleMap.weather ?? getRegionWeather(region),
      experienceByUnit: Object.fromEntries(
        guildState.roster.map((unit) => [unit.id, unit.experience]),
      ),
    });
  }

  let state = createGuildBattleState(activeMap);
  let reducedInterfaceMotion = false;
  let largeInterface = false;
  const compendiumClasses = getCompendiumClasses();
  const compendiumSubclasses = getCompendiumSubclasses();
  const compendiumEquipment = getCompendiumEquipment();
  const compendiumBestiary = getCompendiumBestiary(chapterMaps);
  const discoveredSkillIds = new Set(getPlayerSkillCatalog().map(({ id }) => id));
  const promotionEntries = new Map<string, {
    promotion: CompendiumPromotion;
    baseClassNames: string[];
  }>();
  for (const playerClass of compendiumClasses) {
    for (const promotion of playerClass.promotions) {
      const current = promotionEntries.get(promotion.id);
      if (current) {
        if (!current.baseClassNames.includes(playerClass.name)) {
          current.baseClassNames.push(playerClass.name);
        }
      } else {
        promotionEntries.set(promotion.id, {
          promotion,
          baseClassNames: [playerClass.name],
        });
      }
    }
  }
  const compendiumClassEntries = [
    ...compendiumClasses.map((classEntry) => ({
      id: classEntry.id,
      name: classEntry.name,
      kind: "base" as const,
      classEntry,
    })),
    ...[...promotionEntries.values()].map(({ promotion, baseClassNames }) => ({
      id: promotion.id,
      name: promotion.name,
      kind: "promotion" as const,
      promotion,
      baseClassNames,
    })),
  ];
  let compendiumDiscoveries = readGlobalCompendiumDiscoveries();
  let compendiumCategory: "bestiary" | "equipment" | "classes" = "bestiary";
  let compendiumClassSection: "classes" | "subclasses" = "classes";
  let selectedCompendiumEntryId: string | null = null;
  let selectedUnitId: string | null = null;
  let selectedTargetId: string | null = null;
  let selectedSkillId: string | null = null;
  let selectedItemId: string | null = null;
  let selectedRemedyStatuses: StatusType[] = [];
  let mode: InteractionMode = "inspect";
  let message = "Select a unit. Blue tiles show movement; red enemies are attack targets.";
  let resolvingPhase = false;
  let phaseNoticeVersion = 0;
  let interactionLocked = false;
  let retreated = false;
  let selectedEnemyId: string | null = null;
  let battleActionsDismissed = false;
  let enemyThreatVisible = false;
  let battleLogOpen = false;
  let minimapOpen = true;
  let hoveredPosition: GridPosition | null = null;
  let saveQueue = Promise.resolve();

  let view = new BattleMapView(
    canvas,
    activeMap,
    handleTileClick,
    handleTileContextMenu,
    handleTileHover,
    (zoom: ZoomLevel) => {
      zoomLevel.textContent = `${zoom}×`;
    },
  );

  minimapButton.addEventListener("click", (event) => {
    const bounds = minimapButton.getBoundingClientRect();
    const x = Math.min(
      activeMap.width - 1,
      Math.max(0, Math.floor(((event.clientX - bounds.left) / bounds.width) * activeMap.width)),
    );
    const y = Math.min(
      activeMap.height - 1,
      Math.max(0, Math.floor(((event.clientY - bounds.top) / bounds.height) * activeMap.height)),
    );
    view.centerOn({ x, y });
  });

  function renderMinimap(): void {
    const terrainColors: Record<string, string> = {
      ".": "#73916b",
      F: "#426b47",
      R: "#9c7658",
      "#": "#343b39",
      P: "#b5a74a",
      f: "#b18f58",
      M: "#6f7471",
    };
    const tileWidth = minimapCanvas.width / activeMap.width;
    const tileHeight = minimapCanvas.height / activeMap.height;
    minimapRenderer.fillStyle = "#141d18";
    minimapRenderer.fillRect(0, 0, minimapCanvas.width, minimapCanvas.height);
    for (let y = 0; y < activeMap.height; y += 1) {
      for (let x = 0; x < activeMap.width; x += 1) {
        const code = activeMap.grid[y]?.[x] ?? ".";
        minimapRenderer.fillStyle = terrainColors[code] ?? "#73916b";
        minimapRenderer.fillRect(x * tileWidth, y * tileHeight, tileWidth, tileHeight);
      }
    }
    if (activeMap.objectivePosition) {
      minimapRenderer.strokeStyle = "#f4d875";
      minimapRenderer.lineWidth = 2;
      minimapRenderer.strokeRect(
        activeMap.objectivePosition.x * tileWidth + 1,
        activeMap.objectivePosition.y * tileHeight + 1,
        tileWidth - 2,
        tileHeight - 2,
      );
    }
    for (const player of state.players) {
      if (player.hp <= 0 || player.defeated) continue;
      minimapRenderer.fillStyle = "#d1f1ba";
      minimapRenderer.fillRect(
        player.position.x * tileWidth + tileWidth * 0.25,
        player.position.y * tileHeight + tileHeight * 0.25,
        tileWidth * 0.5,
        tileHeight * 0.5,
      );
    }
    for (const enemy of getVisibleEnemies(state)) {
      if (enemy.hp <= 0 || enemy.defeated) continue;
      minimapRenderer.fillStyle = "#f28a78";
      minimapRenderer.fillRect(
        enemy.position.x * tileWidth + tileWidth * 0.25,
        enemy.position.y * tileHeight + tileHeight * 0.25,
        tileWidth * 0.5,
        tileHeight * 0.5,
      );
    }
  }

  function hasDifferentUnitAtPosition(position: GridPosition): boolean {
    return state.players.some(
      (player) =>
        !player.defeated &&
        player.id !== selectedUnitId &&
        samePosition(player.position, position),
    ) || getVisibleEnemies(state).some(
      (enemy) =>
        enemy.hp > 0 &&
        !enemy.defeated &&
        enemy.id !== selectedUnitId &&
        samePosition(enemy.position, position),
    );
  }

  battleActions.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const position = view.getPositionAtClientPoint(event.clientX, event.clientY);
    if (!position) {
      return;
    }

    const isDifferentUnit = hasDifferentUnitAtPosition(position);
    const isActionControl = target.closest("button, summary, input, select, textarea");
    if (isActionControl && !isDifferentUnit) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    handleTileClick(position);
  });

  function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character] ?? character;
    });
  }

  function persistGuild(): void {
    const slot = activeSaveSlot;
    guildSaveQueue = guildSaveQueue
      .then(() => saveGuild(guildState, slot))
      .catch((error: unknown) => {
        const detail = error instanceof Error ? error.message : String(error);
        saveStatus.textContent = `Guild save failed: ${detail}`;
        console.error("Wardfire guild save failed.", error);
      });
  }

  function syncCompendiumDiscoveries(): void {
    const additions: CompendiumDiscoveries = {
      bestiary: getDefeatedBestiaryEntryIds(state.enemies),
      classes: guildState.roster.flatMap((unit) => [
        unit.classId,
        ...(unit.promotion ? [getPromotionEntryId(unit.promotion.promotedClassName)] : []),
      ]),
      subclasses: guildState.roster.map((unit) => unit.subclass.toLowerCase()),
      skills: state.players.flatMap((player) =>
        player.skills.filter((skillId) => discoveredSkillIds.has(skillId)),
      ),
      equipment: [
        ...guildState.ownedEquipment,
        ...guildState.roster.flatMap((unit) => unit.equipment),
      ],
    };
    const merged = mergeCompendiumDiscoveries(compendiumDiscoveries, additions);
    const changed = ([
      "bestiary",
      "classes",
      "subclasses",
      "skills",
      "equipment",
    ] as const).some((key) => merged[key].length !== compendiumDiscoveries[key].length);
    if (!changed) return;
    compendiumDiscoveries = merged;
    writeGlobalCompendiumDiscoveries(merged);
  }

  function persistBattleAndGuild(snapshot: SliceBattleState): void {
    const slot = activeSaveSlot;
    guildSaveQueue = guildSaveQueue
      .then(async () => {
        await saveQueue;
        await saveBattleAndGuild(snapshot, guildState, slot);
        saveStatus.textContent = `Battle and guild saved · ${new Date().toLocaleTimeString()}`;
      })
      .catch((error: unknown) => {
        const detail = error instanceof Error ? error.message : String(error);
        saveStatus.textContent = `Battle and guild save failed: ${detail}`;
        console.error("Wardfire battle and guild save failed.", error);
      });
  }

  function getGuildProgress(experiencePerUnit: number): GuildBattleRewards["playerProgress"] {
    return getGuildPlayerProgressForBattle(guildState, state.players, experiencePerUnit);
  }

  function setActivePage(page: AppPage | null): void {
    activePage = page;
    const containedPage = page === "guild" || page === "world-map";
    appShell.querySelectorAll<HTMLElement>("[data-page-view]").forEach((pageView) => {
      pageView.hidden = pageView.dataset.pageView !== page;
    });
    appShell.classList.toggle("app-shell--page", page !== null);
    appShell.classList.toggle("app-shell--contained-page", containedPage);
    document.body.classList.toggle("app-page-active", page !== null);
    document.body.classList.toggle("app-page-contained", containedPage);
  }

  function openGuildHall(): void {
    if (outcomeDialog.open) outcomeDialog.close();
    if (!isCityLocationId(guildState.currentLocationId)) {
      message = "The Guild Hall is available in cities. Travel to one from the world map.";
      openWorldMap();
      return;
    }
    activeGuildRegion = getWorldLocation(guildState.currentLocationId).region;
    guildViewMode = "hall";
    guildHallSection = "roster";
    selectedGuildUnitId = guildState.leaderId ??
      guildState.squadIds[0] ??
      guildState.roster[0]?.id ??
      null;
    const updatedGuild = setGuildQuestRegion(
      guildState,
      activeGuildRegion,
    );
    if (updatedGuild !== guildState) {
      guildState = updatedGuild;
      persistGuild();
    }
    renderGuildHall();
    setActivePage("guild");
    requestAnimationFrame(revealSelectedGuildRosterOption);
  }

  function openCityMarket(): void {
    if (!isCityLocationId(guildState.currentLocationId)) return;
    activeGuildRegion = getWorldLocation(guildState.currentLocationId).region;
    guildViewMode = "adventure-shop";
    renderGuildHall();
    setActivePage("guild");
  }

  function renderWorldMap(): void {
    const progress = getFullCampaignProgress(guildState.clearedCampaignNodeIds);
    const currentLocation = getWorldLocation(guildState.currentLocationId);
    const selectedLocation = getWorldLocation(selectedWorldLocationId);
    const isCurrentLocation = selectedLocation.id === currentLocation.id;
    const offer = isCityLocationId(currentLocation.id)
      ? guildState.cityOffers[currentLocation.id]
      : undefined;
    const locationNodes = WORLD_LOCATIONS.map((location) => {
      const current = location.id === currentLocation.id;
      const selected = location.id === selectedLocation.id;
      const unlocked = isWorldLocationUnlocked(location.id, guildState.clearedCampaignNodeIds);
      const reachable = current || canTravelToWorldLocation(
        currentLocation.id,
        location.id,
        guildState.clearedCampaignNodeIds,
      );
      return `<button type="button" class="world-map-node world-map-node--${location.type}${current ? " is-current" : ""}${selected ? " is-selected" : ""}${!unlocked ? " is-locked" : ""}" style="--map-x:${location.x};--map-y:${location.y}" data-world-location="${location.id}" aria-label="${escapeHtml(`${location.name}${current ? ", current location" : !reachable ? ", not yet reachable" : ""}`)}" title="${escapeHtml(location.name)}" aria-pressed="${selected}" ${!unlocked ? "disabled" : ""}>
        <span>${location.type === "city" ? "CITY" : "WILD"}</span><strong>${escapeHtml(location.name)}</strong>
        ${current ? "<small>Current location</small>" : !reachable ? "<small>Not yet reachable</small>" : ""}
      </button>`;
    }).join("");
    const nodeIsUnlocked = (node: (typeof FULL_CAMPAIGN_NODES)[number]): boolean => {
      let unlocked = false;
      if (node.chapterNumber <= 8) {
        unlocked = isCampaignNodeUnlocked(node.id, guildState.clearedCampaignNodeIds);
      } else if (node.routeId) {
        const routeFamily = ["hidden-trail", "main-pass"].includes(node.routeId)
          ? guildState.campaignRouteChoices?.["ember-caverns"]
          : guildState.campaignRouteChoices?.["fallen-citadel"];
        unlocked = routeFamily === node.routeId;
        if (node.chapterNumber === 19 || node.chapterNumber === 27) {
          unlocked = unlocked && guildState.clearedCampaignNodeIds.some((id) => id === `ch${node.chapterNumber === 19 ? 18 : 26}`);
        } else {
          const previous = FULL_CAMPAIGN_NODES.find((candidate) =>
            candidate.chapterNumber === node.chapterNumber - 1 &&
            candidate.routeId === node.routeId,
          );
          unlocked = unlocked && (!previous || guildState.clearedCampaignNodeIds.some((id) => id === previous.id));
        }
      } else if (node.chapterNumber === 22) {
        const emberChoice = guildState.campaignRouteChoices?.["ember-caverns"];
        unlocked = !!emberChoice && guildState.clearedCampaignNodeIds.some((id) =>
          emberChoice === "hidden-trail" ? id === "ch21-hidden-trail" : id === "ch21-main-pass",
        );
      } else if (node.chapterNumber === 30) {
        const fallenChoice = guildState.campaignRouteChoices?.["fallen-citadel"];
        unlocked = !!fallenChoice && guildState.clearedCampaignNodeIds.some((id) =>
          fallenChoice === "forgotten-stair" ? id === "ch29-forgotten-stair" : id === "ch29-front-gate",
        );
      } else {
        const previousChapter = node.chapterNumber - 1;
        const previous = FULL_CAMPAIGN_NODES.find((candidate) =>
          candidate.chapterNumber === previousChapter && !candidate.routeId,
        );
        unlocked = !previous || guildState.clearedCampaignNodeIds.some((id) => id === previous.id);
      }
      return unlocked;
    };
    const nodeRows = selectedLocation.type === "wilderness"
      ? FULL_CAMPAIGN_NODES.filter((node) => node.region === selectedLocation.region).map((node) => {
        const cleared = guildState.clearedCampaignNodeIds.some((id) => id === node.id);
        const unlocked = nodeIsUnlocked(node);
        return `
          <article class="world-node ${cleared ? "world-node--cleared" : unlocked ? "world-node--current" : "world-node--locked"}">
            <span class="world-node__number">${node.chapterNumber}</span>
            <div><p class="eyebrow">${cleared ? "CLEARED" : unlocked ? "AVAILABLE" : "LOCKED"}</p>
              <h3>${escapeHtml(node.title)}</h3><p>Lv ${node.level} · ${escapeHtml(node.objective)}</p></div>
            <button type="button" data-action="open-campaign-node" data-node-id="${node.id}" ${!unlocked || !isCurrentLocation ? "disabled" : ""}>${cleared ? "Replay" : "Open"}</button>
          </article>`;
      }).join("")
      : "";
    const sideRows = selectedLocation.type === "wilderness"
      ? SIDE_MISSION_NODES.filter((side) => side.region === selectedLocation.region).map((side) => {
      const unlocked = guildState.clearedCampaignNodeIds.some((id) => id === side.unlocksAfter);
      const cleared = guildState.clearedCampaignNodeIds.some((id) => id === side.id);
      return `
        <article class="world-node ${cleared ? "world-node--cleared" : unlocked ? "world-node--current" : "world-node--locked"}">
          <span class="world-node__number">S</span>
          <div>
            <p class="eyebrow">${cleared ? "CLEARED" : unlocked ? "SIDE MISSION" : "LOCKED"}</p>
            <h3>${escapeHtml(side.title)}</h3>
            <p>Lv ${side.level} · ${escapeHtml(side.reward)}</p>
          </div>
          <button type="button" data-action="open-side-mission" data-side-id="${side.id}" ${!unlocked || !isCurrentLocation ? "disabled" : ""}>
            ${cleared ? "Replay" : "Open"}
          </button>
        </article>`;
    }).join("")
      : "";
    const routeRows = selectedLocation.type === "wilderness"
      ? ROUTE_SPLITS.filter((split) => split.id === selectedLocation.region).map((split) => {
      const selected = guildState.campaignRouteChoices?.[split.id];
      return `<section class="world-route">
        <p class="eyebrow">LATER CAMPAIGN · ${escapeHtml(split.title)}</p>
        ${split.routes.map((route) =>
          `<div class="${selected === route.id ? "world-route--selected" : ""}">
            <strong>${escapeHtml(route.title)}</strong>
            <span>${escapeHtml(route.description)}</span>
            <button type="button" data-action="choose-campaign-route" data-route-split="${split.id}" data-route-id="${route.id}" ${selected ? "disabled" : ""}>
              ${selected === route.id ? "Chosen" : selected ? "Unavailable" : "Choose"}
            </button>
          </div>`,
        ).join("")}
      </section>`;
    }).join("")
      : "";
    const servicesPanel = !isCurrentLocation
      ? `<p class="world-location-note">Travel here to access this location.</p>
          <button type="button" data-world-action="travel" ${canTravelToWorldLocation(currentLocation.id, selectedLocation.id, guildState.clearedCampaignNodeIds) ? "" : "disabled"}>Travel to ${escapeHtml(selectedLocation.name)}</button>`
      : selectedLocation.type === "city"
        ? `<p>Safe city · full guild access and local services.</p>
            <div class="world-location-actions">
              <button type="button" data-world-action="adventure">Adventure Guild</button>
              <button type="button" data-world-action="guild-hall">Guild Hall</button>
              ${offer?.event ? `<button type="button" data-world-action="event">Special Event</button>` : ""}
            </div>`
        : `<p>Wilderness · only the traveling squad and assigned support can be managed.</p>
            <div class="world-location-actions">
              <button type="button" data-world-action="camp">Field Camp</button>
            </div>
            <p>Available encounters are listed below.</p>`;
    const adventureSideRows = selectedLocation.type === "city"
      ? SIDE_MISSION_NODES.filter((side) => side.region === selectedLocation.region).map((side) => {
        const unlocked = guildState.clearedCampaignNodeIds.some((id) => id === side.unlocksAfter);
        const cleared = guildState.clearedCampaignNodeIds.some((id) => id === side.id);
        return `<article class="world-node ${cleared ? "world-node--cleared" : unlocked ? "world-node--current" : "world-node--locked"}">
          <span class="world-node__number">S</span><div><p class="eyebrow">${cleared ? "CLEARED" : unlocked ? "CONTRACT" : "LOCKED"}</p>
            <h3>${escapeHtml(side.title)}</h3><p>Lv ${side.level} · ${escapeHtml(side.reward)}</p></div>
          <button type="button" data-action="open-side-mission" data-side-id="${side.id}" ${!unlocked || !isCurrentLocation ? "disabled" : ""}>${cleared ? "Replay" : "Open"}</button>
        </article>`;
      }).join("")
      : "";
    const adventurePanel = worldMapView === "adventure" && isCurrentLocation && isCityLocationId(currentLocation.id)
      ? `<section class="world-service-panel">
          <p class="eyebrow">ADVENTURE GUILD</p><h3>Missions &amp; recruitment</h3>
          <p>Browse local side missions and ask about new recruits.</p>
          <div class="world-node-list">${adventureSideRows || "<p>No local contracts are posted.</p>"}</div>
          ${offer?.recruitCandidate && !offer.recruitHired
            ? `<article class="city-candidate"><p class="eyebrow">AVAILABLE RECRUIT</p><h4>${escapeHtml(offer.recruitCandidate.name)}</h4><p>Lv ${offer.recruitCandidate.level} · ${escapeHtml(offer.recruitCandidate.className)} · ${escapeHtml(offer.recruitCandidate.race)}</p><p>${escapeHtml(offer.recruitCandidate.subclass)} · ${escapeHtml([offer.recruitCandidate.personalityTrait, offer.recruitCandidate.backgroundTrait].filter((trait) => trait !== undefined).join(" · "))}</p><p>Joining fee: ${GUILD_RECRUITMENT_FEE} gold</p><button type="button" data-world-action="hire-recruit" ${guildState.gold < GUILD_RECRUITMENT_FEE ? "disabled" : ""}>Recruit</button></article>`
            : "<p>No recruit is currently available. Check again after your next completed battle.</p>"}
          <button type="button" data-world-action="guild-shop">Guild Shop</button>
          <button type="button" data-world-action="back">Back to location</button>
        </section>`
      : "";
    const eventPanel = worldMapView === "event" && isCurrentLocation && isCityLocationId(currentLocation.id)
      ? offer?.event === "festival"
        ? `<section class="world-service-panel"><p class="eyebrow">TOWN FESTIVAL</p><h3>A welcome respite</h3><p>Claim the festival's welcome to restore 5 morale.</p><button type="button" data-world-action="claim-festival" ${offer.eventClaimed ? "disabled" : ""}>${offer.eventClaimed ? "Festival claimed" : "Claim festival welcome"}</button><button type="button" data-world-action="back">Back to location</button></section>`
        : offer?.event === "merchant" && offer.merchantItemId
          ? `<section class="world-service-panel"><p class="eyebrow">TRAVELING MERCHANT</p><h3>A rare arrival</h3><p>Special offer: ${escapeHtml(offer.merchantItemId.replaceAll("_", " "))} · discounted 20% · added to Guild storage.</p><button type="button" data-world-action="buy-merchant" ${offer.eventClaimed || guildState.gold < getGuildShopPrice(guildState, currentLocation.region, offer.merchantItemId === "potion" ? 45 : LIMITED_CONSUMABLE_SHOP_STOCK.find((item) => item.id === offer.merchantItemId)?.price ?? 0, 20) ? "disabled" : ""}>${offer.eventClaimed ? "Offer claimed" : "Buy offer"}</button><button type="button" data-world-action="back">Back to location</button></section>`
          : `<section class="world-service-panel"><p>No special event is available this visit.</p><button type="button" data-world-action="back">Back to location</button></section>`
      : "";
    const campPanel = worldMapView === "camp" && isCurrentLocation && selectedLocation.type === "wilderness"
      ? `<section class="world-service-panel">
          <p class="eyebrow">FIELD CAMP · ${escapeHtml(selectedLocation.name.toUpperCase())}</p>
          <h3>Traveling company</h3>
          <p>The field camp includes only your deployed squad and assigned support.</p>
          <ul class="camp-party-list">${guildState.roster.filter((unit) =>
            guildState.squadIds.includes(unit.id) || guildState.campSupportIds.includes(unit.id),
          ).map((unit) => `<li><b>${escapeHtml(unit.name)}</b><span>${guildState.squadIds.includes(unit.id) ? "Squad" : "Support"} · ${escapeHtml(unit.className)}</span></li>`).join("") || "<li>No guild members are assigned to travel.</li>"}</ul>
          <p>Carried supplies: ${Object.entries(guildState.carriedSupplies).filter(([, count]) => count > 0).map(([id, count]) => `${escapeHtml(id.replaceAll("_", " "))} × ${count}`).join(" · ") || "none"}</p>
          <button type="button" data-world-action="back">Back to location</button>
        </section>`
      : "";
    worldMapContent.innerHTML = `
      <p class="eyebrow">FIXED CAMPAIGN ROUTE</p>
      <h2 id="world-map-title">World Map</h2>
      <p>Campaign progress: ${progress.cleared}/${progress.total} · ${progress.percent}%</p>
      <div class="world-map-layout">
        <div class="world-map-board" aria-label="World locations">${locationNodes}</div>
        <section class="world-location-detail">
          <p class="eyebrow">${selectedLocation.type === "city" ? "CITY" : "WILDERNESS"}</p>
          <h3>${escapeHtml(selectedLocation.name)}</h3><p>${escapeHtml(selectedLocation.description)}</p>
          ${servicesPanel}
          ${adventurePanel}${eventPanel}${campPanel}
          ${selectedLocation.type === "wilderness" && isCurrentLocation
            ? `<p class="eyebrow">CHAPTERS</p><div class="world-node-list">${nodeRows || "<p>No encounters are assigned here yet.</p>"}</div>
                <p class="eyebrow">SIDE MISSIONS</p><div class="world-node-list">${sideRows || "<p>No local contracts are posted.</p>"}</div>${routeRows}`
            : ""}
        </section>
      </div>
      <p class="world-current-location">Current location: <b>${escapeHtml(currentLocation.name)}</b></p>`;
  }

  function openWorldMap(): void {
    if (activePage === "game-menu") {
      worldMapReturnPage = "game-menu";
    } else if (activePage !== "campaign-detail" && activePage !== "world-map") {
      worldMapReturnPage = null;
    }
    if (outcomeDialog.open) outcomeDialog.close();
    selectedWorldLocationId = guildState.currentLocationId;
    worldMapView = "map";
    if (isCityLocationId(guildState.currentLocationId)) {
      guildState = prepareCityServices(guildState, guildState.currentLocationId);
      persistGuild();
    }
    renderWorldMap();
    setActivePage("world-map");
  }

  function renderMetricGrid(metrics: [string, string | number][]): string {
    return `<dl class="compendium-metrics">${metrics.map(([label, value]) => `
      <div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(typeof value === "number" ? formatCompendiumNumber(value) : value)}</dd></div>`).join("")}</dl>`;
  }

  function formatCompendiumPercentage(value: number): string {
    return `${formatCompendiumNumber(value)}%`;
  }

  function renderSkillFacts(skill: CompendiumSkill["definition"]): string {
    const facts = [
      skill.kind,
      `Unlocks at level ${formatCompendiumNumber(skill.unlockLevel)}`,
      `${formatCompendiumId(skill.target)} · Range ${formatCompendiumNumber(skill.range.min)}–${formatCompendiumNumber(skill.range.max)}`,
      [
        skill.cost.stm ? `${formatCompendiumNumber(skill.cost.stm)} STM` : "",
        skill.cost.mp ? `${formatCompendiumNumber(skill.cost.mp)} MP` : "",
      ].filter(Boolean).join(" / ") ? `Cost ${[
        skill.cost.stm ? `${formatCompendiumNumber(skill.cost.stm)} STM` : "",
        skill.cost.mp ? `${formatCompendiumNumber(skill.cost.mp)} MP` : "",
      ].filter(Boolean).join(" / ")}` : "No resource cost",
      `Cooldown ${formatCompendiumNumber(skill.cooldown)}`,
      skill.power !== undefined ? `Power ${formatCompendiumNumber(skill.power)}` : "",
      skill.scaling ? `Scaling ${formatCompendiumId(skill.scaling)}` : "",
      skill.element ? `Element ${formatCompendiumId(skill.element)}` : "",
      skill.shape ? `Shape ${formatCompendiumId(skill.shape)}` : "",
      skill.radius !== undefined ? `Radius ${formatCompendiumNumber(skill.radius)}` : "",
      skill.status ? `${formatCompendiumId(skill.status.type)} · ${Math.round(skill.status.chance * 100)}% · ${skill.status.duration} turns` : "",
      skill.accuracyBonus !== undefined ? `Accuracy ${skill.accuracyBonus >= 0 ? "+" : ""}${formatCompendiumNumber(skill.accuracyBonus)}` : "",
      skill.healPercent !== undefined ? `Healing ${Math.round(skill.healPercent * 100)}%` : "",
      skill.duration !== undefined ? `Duration ${skill.duration} turns` : "",
      skill.modifiers ? `Modifiers ${Object.entries(skill.modifiers).map(([key, value]) => `${formatCompendiumId(key)} ${value >= 0 ? "+" : ""}${formatCompendiumNumber(value)}`).join(", ")}` : "",
      skill.debuff ? `${formatCompendiumId(skill.debuff.stat)} ${skill.debuff.amount >= 0 ? "+" : ""}${formatCompendiumNumber(skill.debuff.amount)} · ${formatCompendiumNumber(skill.debuff.duration)} turns` : "",
      skill.tauntRadius !== undefined ? `Taunt radius ${formatCompendiumNumber(skill.tauntRadius)}` : "",
      skill.damagePercent !== undefined ? `Damage ${Math.round(skill.damagePercent * 100)}%` : "",
      skill.chargeTurns !== undefined ? `Charge ${formatCompendiumNumber(skill.chargeTurns)} turns` : "",
      skill.usesPerBattle !== undefined ? `${formatCompendiumNumber(skill.usesPerBattle)} uses per battle` : "",
      skill.spirit ? `Spirit ${formatCompendiumId(skill.spirit)}` : "",
    ].filter(Boolean);
    return facts.map((fact) => escapeHtml(fact)).join(" · ");
  }

  function renderCompendiumSkills(skills: readonly CompendiumSkill[]): string {
    if (!skills.length) return "<p class=\"compendium-empty-note\">No skills are defined for this entry yet.</p>";
    return `<ul class="compendium-skill-list">${skills.map(({ id, definition }) => {
      const discovered = compendiumDiscoveries.skills.includes(id);
      return `<li class="compendium-skill${discovered ? "" : " is-locked"}">
        <strong>${discovered ? escapeHtml(definition.name) : "Unknown skill"}</strong>
        <small>${discovered
          ? renderSkillFacts(definition)
          : `Locked · learn this skill at class level ${definition.unlockLevel}.`}</small>
      </li>`;
    }).join("")}</ul>`;
  }

  function renderClassStats(classEntry: CompendiumClass): string {
    const stats = classEntry.stats;
    return renderMetricGrid([
      ["HP", stats.maxHp],
      ["Attack", stats.attack],
      ["Magic", stats.magic],
      ["Faith power", stats.faithPower],
      ["Defense", stats.defense],
      ["Magic resistance", stats.magicRes],
      ["Status resistance", formatCompendiumPercentage(stats.statusResistance)],
      ["Accuracy", formatCompendiumPercentage(stats.accuracy)],
      ["Critical rate", formatCompendiumPercentage(stats.critRate)],
      ["Evasion", formatCompendiumPercentage(stats.evasion)],
      ["Speed", stats.speed],
      ["Movement", stats.movement],
      ["Resource pool", stats.resourcePool.toUpperCase()],
      ["Max STM", stats.maxStm],
      ["Max MP", stats.maxMp],
      ["STM regeneration", stats.stmRegen],
      ["MP regeneration", stats.mpRegen],
      ["Basic attack", stats.basicAttack?.weaponName ?? "None"],
      ["Attack range", stats.basicAttack
        ? `${stats.basicAttack.range.min}–${stats.basicAttack.range.max}`
        : "—"],
    ]);
  }

  function renderPromotionDetails(promotion: CompendiumPromotion, baseClassNames: string[]): string {
    return `<p class="compendium-detail-lede">Promotion paths from ${baseClassNames.map(escapeHtml).join(" / ")} · ${escapeHtml(formatCompendiumId(promotion.path))} path · available from level ${PROMOTION_LEVEL}${promotion.requiresElement ? " with a matching elemental item" : ""}.</p>
      <p class="compendium-detail-lede">The current combat data does not define a separate advanced-class stat profile; promoted units retain their base-class profile.</p>
      <h4>Promotion skills</h4>
      ${renderCompendiumSkills(promotion.skills)}`;
  }

  function renderClassDetails(classEntry: CompendiumClass): string {
    const promotions = classEntry.promotions.map((promotion) => {
      const discovered = compendiumDiscoveries.classes.includes(promotion.id);
      return `<article class="compendium-promotion">
        <strong>${discovered ? escapeHtml(promotion.name) : "Unknown promotion"}</strong>
        <small>${discovered
          ? `${escapeHtml(formatCompendiumId(promotion.path))} path · level ${PROMOTION_LEVEL}${promotion.requiresElement ? " · elemental item required" : ""}`
          : `Locked · promote a ${escapeHtml(classEntry.name)} to reveal this path.`}</small>
        ${discovered ? renderCompendiumSkills(promotion.skills) : ""}
      </article>`;
    }).join("");
    return `<p class="compendium-detail-lede">Reference profile · level 1 Human · stats reflect the current combat rules.</p>
      ${renderClassStats(classEntry)}
      <h4>Class skills</h4>
      ${renderCompendiumSkills(classEntry.skills)}
      <h4>Promotion paths</h4>
      <div class="compendium-promotion-list">${promotions}</div>`;
  }

  function renderSubclassDetails(subclass: CompendiumSubclass): string {
    const recipes = subclass.recipes.length
      ? `<h4>Available recipes</h4>
        <ul class="compendium-recipe-list">${subclass.recipes.map((recipe) => `
          <li><strong>${escapeHtml(recipe.name)}</strong>
            <small>${Object.entries(recipe.materials).map(([id, count]) =>
              `${count} ${formatCompendiumId(id)}`,
            ).map(escapeHtml).join(" · ")} · ${recipe.goldFee} gold${recipe.blueprints
              ? ` · ${Object.entries(recipe.blueprints).map(([id, count]) => `${count} ${formatCompendiumId(id)}`).map(escapeHtml).join(" · ")}`
              : ""}</small>
          </li>`).join("")}</ul>`
      : "<p class=\"compendium-empty-note\">No recipes currently use this profession.</p>";
    return `<p class="compendium-detail-lede">${escapeHtml(subclass.description)}</p>${recipes}`;
  }

  function renderEquipmentDetails(equipment: CompendiumEquipment): string {
    const bonuses = Object.entries(equipment.bonuses);
    const recipe = equipment.recipe;
    return `<p class="compendium-detail-lede">${escapeHtml(formatCompendiumId(equipment.rarity))} ${escapeHtml(equipment.slot)} · ${equipment.shopAvailable ? "Available from the guild shop" : "Not sold in the guild shop"} · ${equipment.price} gold</p>
      <h4>Bonuses</h4>
      ${bonuses.length
        ? renderMetricGrid(bonuses.map(([label, value]) => [label, `+${formatCompendiumNumber(value)}`]))
        : "<p class=\"compendium-empty-note\">No stat bonuses.</p>"}
      <h4>Class compatibility</h4>
      <p class="compendium-detail-lede">${equipment.classIds.map(escapeHtml).join(" · ")}</p>
      ${equipment.passiveDescription
        ? `<h4>Passive effect</h4><p class="compendium-detail-lede">${escapeHtml(equipment.passiveDescription)}</p>`
        : ""}
      ${recipe
        ? `<h4>Crafting recipe</h4>
          <p class="compendium-detail-lede">Crafter: ${recipe.crafterSubclasses.map(formatCompendiumId).map(escapeHtml).join(" · ")} · ${recipe.goldFee} gold</p>
          <ul class="compendium-recipe-list">${[
            ...Object.entries(recipe.materials).map(([id, count]) => `${count} ${formatCompendiumId(id)}`),
            ...Object.entries(recipe.blueprints ?? {}).map(([id, count]) => `${count} ${formatCompendiumId(id)}`),
          ].map((material) => `<li>${escapeHtml(material)}</li>`).join("")}</ul>`
        : "<p class=\"compendium-empty-note\">No crafting recipe is currently defined.</p>"}`;
  }

  function renderEnemyAbilityFacts(ability: CompendiumEnemy["abilities"][number]["definition"]): string {
    return [
      ability.kind ? formatCompendiumId(ability.kind) : "",
      `Power ${formatCompendiumNumber(ability.power)}`,
      ability.scaling ? `Scaling ${formatCompendiumId(ability.scaling)}` : "",
      `Range ${formatCompendiumNumber(ability.range.min)}–${formatCompendiumNumber(ability.range.max)}`,
      `Cooldown ${formatCompendiumNumber(ability.cooldown)}`,
      ability.element ? `Element ${formatCompendiumId(ability.element)}` : "",
      ability.status ? `${formatCompendiumId(ability.status.type)} · ${Math.round(ability.status.chance * 100)}% · ${ability.status.duration} turns` : "",
      ability.shape ? `Shape ${formatCompendiumId(ability.shape)}` : "",
      ability.radius !== undefined ? `Radius ${formatCompendiumNumber(ability.radius)}` : "",
      ability.healPercent !== undefined ? `Healing ${Math.round(ability.healPercent * 100)}%` : "",
      ability.duration !== undefined ? `Duration ${ability.duration} turns` : "",
      ability.modifiers ? `Modifiers ${Object.entries(ability.modifiers).map(([key, value]) => `${formatCompendiumId(key)} ${value >= 0 ? "+" : ""}${formatCompendiumNumber(value)}`).join(", ")}` : "",
      ability.movementPenalty !== undefined ? `Movement penalty ${formatCompendiumNumber(ability.movementPenalty)}` : "",
      ability.chargeTurns !== undefined ? `Charge ${formatCompendiumNumber(ability.chargeTurns)} turns` : "",
      ability.leapRange !== undefined ? `Leap range ${formatCompendiumNumber(ability.leapRange)}` : "",
      ability.bonusPerTile !== undefined ? `Bonus per tile ${formatCompendiumNumber(ability.bonusPerTile)}` : "",
      ability.maxBonusTiles !== undefined ? `Maximum bonus tiles ${formatCompendiumNumber(ability.maxBonusTiles)}` : "",
      ability.unlockAtHpPercent !== undefined ? `Used below ${Math.round(ability.unlockAtHpPercent * 100)}% HP` : "",
      ability.centerOnSelf ? "Centered on self" : "",
    ].filter(Boolean).map(escapeHtml).join(" · ");
  }

  function renderEnemyDetails(enemy: CompendiumEnemy): string {
    const stats = enemy.stats;
    const drops = enemy.drops;
    const abilities = enemy.abilities.length
      ? `<h4>Abilities</h4><ul class="compendium-skill-list">${enemy.abilities.map(({ definition }) => `
          <li class="compendium-skill"><strong>${escapeHtml(definition.name)}</strong><small>${renderEnemyAbilityFacts(definition)}</small></li>`).join("")}</ul>`
      : "<p class=\"compendium-empty-note\">No special abilities are listed for this enemy.</p>";
    const dropDetails = drops
      ? `<h4>Drops</h4><p class="compendium-detail-lede">${drops.chance}% chance · ${drops.materials.map(escapeHtml).join(" · ")}</p>`
      : "<p class=\"compendium-empty-note\">No drops are currently listed for this enemy.</p>";
    return `<p class="compendium-detail-lede">${escapeHtml(enemy.tag)} · ${escapeHtml(enemy.role)} · ${escapeHtml(formatCompendiumId(enemy.ai))} AI · ${enemy.ranks.map(formatCompendiumId).map(escapeHtml).join(" / ")}</p>
      <p class="compendium-detail-lede">Encounter levels ${enemy.levelRange[0]}–${enemy.levelRange[1]} · reference stats at level ${enemy.referenceLevel} (${escapeHtml(formatCompendiumId(enemy.referenceRank))})${enemy.weaknesses.length ? ` · Weak to ${enemy.weaknesses.map(formatCompendiumId).map(escapeHtml).join(", ")}` : " · No listed weaknesses"}.</p>
      ${renderMetricGrid([
        ["HP", stats.maxHp],
        ["Offense", stats.offense],
        ["Defense", stats.defense],
        ["Magic resistance", stats.magicRes],
        ["Status resistance", formatCompendiumPercentage(stats.statusResistance)],
        ["Accuracy", formatCompendiumPercentage(stats.accuracy)],
        ["Critical rate", formatCompendiumPercentage(stats.critRate)],
        ["Evasion", formatCompendiumPercentage(stats.evasion)],
        ["Speed", stats.speed],
        ["Movement", stats.movement],
        ["Attack range", `${stats.range.min}–${stats.range.max}`],
      ])}
      ${abilities}${dropDetails}`;
  }

  function renderCompendiumHub(): string {
    const cards = [
      {
        id: "bestiary",
        title: "Bestiary",
        description: "Record enemies and their abilities, weaknesses, stats, and drops by defeating them.",
        count: `${compendiumDiscoveries.bestiary.length} / ${compendiumBestiary.length}`,
      },
      {
        id: "equipment",
        title: "Equipment",
        description: "Review discovered gear, bonuses, passive effects, class compatibility, and recipes.",
        count: `${compendiumDiscoveries.equipment.length} / ${compendiumEquipment.length}`,
      },
      {
        id: "classes",
        title: "Classes & Subclasses",
        description: "Browse discovered classes, promotion paths, skills, stats, and guild professions.",
        count: `${compendiumDiscoveries.classes.length + compendiumDiscoveries.subclasses.length} / ${compendiumClassEntries.length + compendiumSubclasses.length}`,
      },
    ];
    return `<p class="eyebrow">EXTRAS · FIELD LIBRARY</p>
      <h2 id="game-menu-title">Extras</h2>
      <p class="game-menu-lede">Discover information through play. Entries are shared across all save slots; unknown details stay hidden until encountered or acquired.</p>
      <div class="compendium-hub">${cards.map((card) => `
        <button type="button" class="compendium-hub-card" data-menu-action="open-compendium" data-category="${card.id}">
          <span class="compendium-count">${escapeHtml(card.count)} DISCOVERED</span>
          <strong>${escapeHtml(card.title)}</strong>
          <small>${escapeHtml(card.description)}</small>
        </button>`).join("")}</div>
      <button class="game-menu-back" type="button" data-menu-action="home">Back to menu</button>`;
  }

  function renderCompendiumBrowser(): string {
    syncCompendiumDiscoveries();
    const listEntries = compendiumCategory === "bestiary"
      ? compendiumBestiary.map((entry) => ({
        id: entry.id,
        name: entry.name,
        kind: "bestiary" as const,
        known: compendiumDiscoveries.bestiary.includes(entry.id),
      }))
      : compendiumCategory === "equipment"
        ? compendiumEquipment.map((entry) => ({
          id: entry.id,
          name: entry.name,
          kind: "equipment" as const,
          known: compendiumDiscoveries.equipment.includes(entry.id),
        }))
        : compendiumClassSection === "subclasses"
          ? compendiumSubclasses.map((entry) => ({
            id: entry.id,
            name: entry.name,
            kind: "subclass" as const,
            known: compendiumDiscoveries.subclasses.includes(entry.id),
          }))
          : compendiumClassEntries.map((entry) => ({
            id: entry.id,
            name: entry.name,
            kind: entry.kind,
            known: compendiumDiscoveries.classes.includes(entry.id),
          }));
    if (!listEntries.some((entry) => entry.id === selectedCompendiumEntryId)) {
      selectedCompendiumEntryId = listEntries[0]?.id ?? null;
    }
    const selected = listEntries.find((entry) => entry.id === selectedCompendiumEntryId);
    let details = "<p class=\"compendium-empty-note\">No entries are available.</p>";
    if (selected && !selected.known) {
      const instruction = selected.kind === "bestiary"
        ? "Defeat an enemy to record its entry."
        : selected.kind === "equipment"
          ? "Acquire or equip this item to reveal its entry."
          : selected.kind === "subclass"
            ? "Meet a guild member with this profession to reveal its entry."
            : selected.kind === "promotion"
              ? `Promote a guild member to reveal this class. Promotions become available at level ${PROMOTION_LEVEL}.`
              : "Recruit or create a guild member with this class to reveal its entry.";
      details = `<p class="eyebrow">LOCKED ENTRY</p>
        <h3>Unknown entry</h3>
        <p class="compendium-detail-lede">${escapeHtml(instruction)}</p>`;
    } else if (selected?.kind === "bestiary") {
      const enemy = compendiumBestiary.find((entry) => entry.id === selected.id);
      if (enemy) details = `<p class="eyebrow">BESTIARY ENTRY</p><h3>${escapeHtml(enemy.name)}</h3>${renderEnemyDetails(enemy)}`;
    } else if (selected?.kind === "equipment") {
      const equipment = compendiumEquipment.find((entry) => entry.id === selected.id);
      if (equipment) details = `<p class="eyebrow">EQUIPMENT ENTRY</p><h3>${escapeHtml(equipment.name)}</h3>${renderEquipmentDetails(equipment)}`;
    } else if (selected?.kind === "subclass") {
      const subclass = compendiumSubclasses.find((entry) => entry.id === selected.id);
      if (subclass) details = `<p class="eyebrow">GUILD PROFESSION</p><h3>${escapeHtml(subclass.name)}</h3>${renderSubclassDetails(subclass)}`;
    } else if (selected?.kind === "base") {
      const classEntry = compendiumClasses.find((entry) => entry.id === selected.id);
      if (classEntry) details = `<p class="eyebrow">CLASS ENTRY</p><h3>${escapeHtml(classEntry.name)}</h3>${renderClassDetails(classEntry)}`;
    } else if (selected?.kind === "promotion") {
      const entry = promotionEntries.get(selected.id);
      if (entry) details = `<p class="eyebrow">PROMOTED CLASS</p><h3>${escapeHtml(entry.promotion.name)}</h3>${renderPromotionDetails(entry.promotion, entry.baseClassNames)}`;
    }
    const count = listEntries.filter((entry) => entry.known).length;
    const title = compendiumCategory === "bestiary"
      ? "Bestiary"
      : compendiumCategory === "equipment"
        ? "Equipment"
        : compendiumClassSection === "classes" ? "Classes" : "Subclasses";
    return `<p class="eyebrow">EXTRAS · COMPENDIUM</p>
      <h2 id="game-menu-title">${title}</h2>
      ${compendiumCategory === "classes" ? `<nav class="compendium-section-tabs" aria-label="Class directory">
        <button type="button" data-menu-action="compendium-section" data-section="classes" aria-pressed="${compendiumClassSection === "classes"}">Classes</button>
        <button type="button" data-menu-action="compendium-section" data-section="subclasses" aria-pressed="${compendiumClassSection === "subclasses"}">Subclasses</button>
      </nav>` : ""}
      <p class="compendium-progress">${count} of ${listEntries.length} entries discovered</p>
      <div class="compendium-layout">
        <nav class="compendium-entry-list" aria-label="${escapeHtml(title)} entries">
          ${listEntries.map((entry, index) => `
            <button type="button" class="compendium-entry${entry.known ? "" : " is-locked"}${selected?.id === entry.id ? " is-selected" : ""}" data-menu-action="select-compendium-entry" data-entry-id="${escapeHtml(entry.id)}" aria-pressed="${selected?.id === entry.id}">
              <span>${String(index + 1).padStart(2, "0")}</span>
              <strong>${entry.known ? escapeHtml(entry.name) : "Unknown entry"}</strong>
              <small>${entry.known ? "Discovered" : "Locked"}</small>
            </button>`).join("")}
        </nav>
        <section class="compendium-detail" aria-live="polite">${details}</section>
      </div>
      <button class="game-menu-back" type="button" data-menu-action="extras">Back to Extras</button>`;
  }

  function renderFieldGuideTopic(): string {
    const topic = FIELD_GUIDE_TOPICS.find(
      (candidate) => candidate.id === selectedFieldGuideTopic,
    );
    if (!topic) {
      throw new Error(`Unknown Field Guide topic "${selectedFieldGuideTopic}".`);
    }
    return `
      <div class="field-guide-layout">
        <nav class="field-guide-category-list" aria-label="How to Play topics">
          ${FIELD_GUIDE_TOPICS.map((candidate, index) => `
            <button type="button" class="field-guide-category${candidate.id === topic.id ? " is-selected" : ""}" data-menu-action="select-guide-topic" data-guide-topic="${escapeHtml(candidate.id)}" aria-pressed="${candidate.id === topic.id}">
              <span>${String(index + 1).padStart(2, "0")}</span>
              <strong>${escapeHtml(candidate.title)}</strong>
            </button>`).join("")}
        </nav>
        <section class="field-guide-topic" aria-live="polite">
          <h3>${escapeHtml(topic.title)}</h3>
          <p class="game-menu-lede">${escapeHtml(topic.intro)}</p>
          <ul class="game-menu-guide">
            ${topic.entries.map((entry) => `<li><b>${escapeHtml(entry.heading)}</b><span>${escapeHtml(entry.text)}</span></li>`).join("")}
          </ul>
        </section>
      </div>
      <button class="game-menu-back" type="button" data-menu-action="home">Back to menu</button>`;
  }

  function renderCharacterPreview(
    raceId: PlayerRaceId,
    classId: PlayerClassId,
  ): string {
    const race = PLAYER_RACES.find((candidate) => candidate.id === raceId);
    const playerClass = PLAYER_CLASSES.find(
      (candidate) => candidate.id === classId,
    );
    if (!race || !playerClass) {
      throw new Error("Cannot render a character preview for an unknown race or class.");
    }
    return `
      <aside class="character-preview" data-character-preview aria-label="Character preview">
        <div class="character-preview-stage">
          <p class="eyebrow">LEADER PREVIEW</p>
          <img class="character-preview-race-art" data-preview-race-art src="${escapeHtml(getCharacterPreviewUrl(race.id))}" alt="${escapeHtml(`${race.name} character preview`)}">
          <div class="character-preview-emblem">
            <img data-preview-class-emblem src="${escapeHtml(getClassEmblemUrl(playerClass.id))}" alt="${escapeHtml(`${playerClass.name} class emblem`)}">
          </div>
        </div>
        <div class="character-preview-caption">
          <div class="character-preview-name">
            <span class="eyebrow">LEADER</span>
            <strong data-preview-leader-name>Your leader</strong>
          </div>
          <div class="character-preview-details">
            <div><span>Race</span><strong data-preview-race-name>${escapeHtml(race.name)}</strong></div>
            <div><span>Class</span><strong data-preview-class-name>${escapeHtml(playerClass.name)}</strong></div>
          </div>
        </div>
      </aside>`;
  }

  function updateCharacterPreviewName(form: HTMLFormElement): void {
    const nameInput = form.querySelector<HTMLInputElement>('input[name="leader-name"]');
    const previewName = gameMenuContent.querySelector<HTMLElement>("[data-preview-leader-name]");
    if (!nameInput || !previewName) {
      throw new Error("The character preview is missing its leader-name field.");
    }
    previewName.textContent = nameInput.value.trim() || "Your leader";
  }

  function updateCharacterPreview(form: HTMLFormElement): void {
    const raceSelect = form.querySelector<HTMLSelectElement>('select[name="race"]');
    const classSelect = form.querySelector<HTMLSelectElement>('select[name="class"]');
    const race = PLAYER_RACES.find((candidate) => candidate.id === raceSelect?.value);
    const playerClass = PLAYER_CLASSES.find(
      (candidate) => candidate.id === classSelect?.value,
    );
    if (!race || !playerClass) {
      console.error("Wardfire could not resolve the selected character race or class.");
      return;
    }
    const preview = gameMenuContent.querySelector<HTMLElement>("[data-character-preview]");
    const raceArt = preview?.querySelector<HTMLImageElement>("[data-preview-race-art]");
    const classEmblem = preview?.querySelector<HTMLImageElement>("[data-preview-class-emblem]");
    const previewRaceName = preview?.querySelector<HTMLElement>("[data-preview-race-name]");
    const previewClassName = preview?.querySelector<HTMLElement>("[data-preview-class-name]");
    if (!preview || !raceArt || !classEmblem || !previewRaceName || !previewClassName) {
      throw new Error("The character preview markup is incomplete.");
    }
    raceArt.src = getCharacterPreviewUrl(race.id);
    raceArt.alt = `${race.name} character preview`;
    classEmblem.src = getClassEmblemUrl(playerClass.id);
    classEmblem.alt = `${playerClass.name} class emblem`;
    previewRaceName.textContent = race.name;
    previewClassName.textContent = playerClass.name;
  }

  function renderGameMenu(page: GameMenuPage): void {
    syncCompendiumDiscoveries();
    const selectableBattles = chapterMaps
      .filter((map) => map.id !== "m3-mechanics-lab")
      .map((map) => `<option value="${escapeHtml(map.id)}"${map.id === activeMap.id ? " selected" : ""}>${escapeHtml(map.title)}</option>`)
      .join("");
    const selectedSummary = saveSlotSummaries.find((summary) => summary.id === selectedSaveSlot);
    const selectedHasData = Boolean(selectedSummary?.battle || selectedSummary?.guild);
    const copySourceSummary = saveSlotSummaries.find((summary) => summary.id === copySourceSaveSlot);
    const copySourceHasData = Boolean(copySourceSummary?.battle || copySourceSummary?.guild);
    const hasAlternateCopySource = saveSlotSummaries.some((summary) =>
      summary.id !== selectedSaveSlot && Boolean(summary.battle || summary.guild),
    );
    const slotLabel = (slot: SaveSlotId): string => `Save ${SAVE_SLOT_IDS.indexOf(slot) + 1}`;
    const slotManagementActions = `
      <button type="button" data-menu-action="restart-chapter" ${selectedSaveSlot !== activeSaveSlot || !hasExistingCampaign ? "disabled" : ""}>Restart active chapter</button>
      <button type="button" data-menu-action="copy-data" ${!hasAlternateCopySource ? "disabled" : ""}>Copy data</button>
      <button type="button" data-menu-action="erase-data" ${!selectedHasData ? "disabled" : ""}>Erase data</button>`;
    const slotDescription = (slot: SaveSlotId): string => {
      const summary = saveSlotSummaries.find((candidate) => candidate.id === slot);
      if (!summary?.battle && !summary?.guild) return "— No data —";
      const chapterTitle = summary.battle
        ? chapterById.get(summary.battle.state.chapterId)?.title ?? summary.battle.state.chapterId
        : "Campaign ready";
      const guildName = summary.guild?.guildName ?? "Unnamed guild";
      return `${guildName} · ${chapterTitle}`;
    };
    const modeCopy = {
      campaign: {
        title: "Campaign",
        description: "Follow the chapter map, make choices across the world, and carry your guild progress forward.",
        action: gameMenuIntent === "new-game" ? "new-campaign-mode" : "campaign",
        actionLabel: gameMenuIntent === "new-game" ? "Choose a save slot" : "Continue to campaign",
      },
      skirmish: {
        title: "Skirmish",
        description: "Choose a standalone battle and practice your tactics without advancing the campaign map.",
        action: "skirmish",
        actionLabel: "Choose a battle",
      },
      events: {
        title: "Events",
        description: "Limited-time scenarios are planned for a future update.",
        action: "",
        actionLabel: "Coming later",
      },
    }[selectedGameMode];
    const saveSlotChoices = SAVE_SLOT_IDS.map((slot, index) => {
      const summary = saveSlotSummaries.find((candidate) => candidate.id === slot);
      const current = summary?.battle;
      const selected = slot === selectedSaveSlot;
      return `<button type="button" class="save-slot-choice${selected ? " is-selected" : ""}" data-menu-action="select-save-slot" data-slot-id="${slot}" aria-pressed="${selected}">
        <span class="save-slot-index">DATA ${String(index + 1).padStart(2, "0")}</span>
        <strong>${escapeHtml(summary?.guild?.guildName ?? (current ? "Campaign" : "— NO DATA —"))}</strong>
        <small>${escapeHtml(current ? chapterById.get(current.state.chapterId)?.title ?? current.state.chapterId : summary?.guild ? "Guild record available" : "Empty save slot")}</small>
      </button>`;
    }).join("");
    const savePageActions = saveManagerMode === "copy"
      ? `<label class="game-menu-select">Copy data from
          <select data-copy-source>${SAVE_SLOT_IDS.map((slot) => `<option value="${slot}"${slot === copySourceSaveSlot ? " selected" : ""}>${escapeHtml(slotLabel(slot))} · ${escapeHtml(slotDescription(slot))}</option>`).join("")}</select>
        </label>
        <button class="game-menu-primary" type="button" data-menu-action="copy-selected" ${!copySourceHasData || copySourceSaveSlot === selectedSaveSlot ? "disabled" : ""}>Copy to ${escapeHtml(slotLabel(selectedSaveSlot))}</button>
        <button class="game-menu-back" type="button" data-menu-action="save-manager">Back to save slots</button>`
      : saveManagerMode === "erase"
        ? `<p class="save-slot-note">Erasing a slot removes its campaign and battle autosaves. Other slots are not affected.</p>
          <button class="game-menu-primary game-menu-danger" type="button" data-menu-action="erase-selected" ${!selectedHasData ? "disabled" : ""}>Erase ${escapeHtml(slotLabel(selectedSaveSlot))}</button>
          <button class="game-menu-back" type="button" data-menu-action="save-manager">Back to save slots</button>`
        : saveManagerMode === "new-game"
          ? `<p class="save-slot-note">Choose where this new campaign will be stored. Existing data in that slot will require confirmation before it is replaced.</p>
              <div class="game-menu-actions">
                <button class="game-menu-primary" type="button" data-menu-action="begin-new-game-slot">Continue with ${escapeHtml(slotLabel(selectedSaveSlot))}</button>
                ${slotManagementActions}
              </div>
              <button class="game-menu-back" type="button" data-menu-action="new-game">Back to game modes</button>`
        : `<div class="game-menu-actions">
            <button class="game-menu-primary" type="button" data-menu-action="load-selected" ${!selectedHasData ? "disabled" : ""}>Load this data</button>
            <button type="button" data-menu-action="save-selected" ${!hasExistingCampaign ? "disabled" : ""}>Save current progress here</button>
              ${slotManagementActions}
              <button type="button" data-menu-action="guild" ${selectedSaveSlot !== activeSaveSlot || !selectedHasData ? "disabled" : ""}>Open Guild Hall</button>
              <button class="game-menu-back" type="button" data-menu-action="home">Back to menu</button>
          </div>
            <p class="save-slot-note">Each slot stores its own guild and chapter autosaves. Restart is available for the active save slot.</p>`;
    const content = page === "title"
      ? `
        <p class="eyebrow">A TACTICAL FANTASY PROTOTYPE</p>
        <h1 id="game-menu-title">WARDFIRE</h1>
        <p class="game-menu-lede">A quiet road. A long campaign. One careful move at a time.</p>
        <button class="game-menu-primary game-menu-enter" type="button" data-menu-action="enter" ${saveDataReady ? "" : "disabled"}>${saveDataReady ? "Enter" : "Loading saves…"}</button>
        <p class="game-menu-footnote">A standalone tactical adventure</p>`
      : page === "home"
        ? `
          <p class="eyebrow">CAMPFIRE · MAIN MENU</p>
          <h2 id="game-menu-title">Welcome back, commander.</h2>
          <p class="game-menu-lede">${hasExistingCampaign ? `${escapeHtml(guildState.guildName)} is ready at ${escapeHtml(activeMap.title)}.` : "A new journey is waiting to begin."}</p>
          <div class="game-menu-home-list" aria-label="Main menu">
            <button class="game-menu-home-option" type="button" data-menu-action="continue" ${!hasExistingCampaign ? "disabled" : ""}>
              <span>01</span><strong>Resume Chapter</strong><small>${hasExistingCampaign ? `Continue ${escapeHtml(activeMap.title)} from ${escapeHtml(slotLabel(activeSaveSlot))}.` : "No campaign is saved in the selected slot."}</small>
            </button>
            <button class="game-menu-home-option" type="button" data-menu-action="new-game">
              <span>02</span><strong>New Game</strong><small>Start a new campaign.</small>
            </button>
            <button class="game-menu-home-option" type="button" data-menu-action="saves">
              <span>03</span><strong>Load Game</strong><small>Load or manage a campaign save.</small>
            </button>
            <button class="game-menu-home-option" type="button" data-menu-action="settings">
              <span>04</span><strong>Settings</strong><small>Adjust interface size and motion.</small>
            </button>
            <button class="game-menu-home-option" type="button" data-menu-action="tutorial">
              <span>05</span><strong>How to Play</strong><small>Quick steps and battlefield rules.</small>
            </button>
            <button class="game-menu-home-option" type="button" data-menu-action="extras">
              <span>06</span><strong>Extras</strong><small>Browse the Bestiary, Equipment, Classes, and Subclasses.</small>
            </button>
            <button class="game-menu-home-option" type="button" data-menu-action="quit">
              <span>07</span><strong>Quit</strong><small>Return to the title screen.</small>
            </button>
          </div>`
        : page === "extras"
          ? renderCompendiumHub()
          : page === "compendium"
            ? renderCompendiumBrowser()
        : page === "modes"
          ? `
            <p class="eyebrow">CHOOSE YOUR PATH</p>
            <h2 id="game-menu-title">Game modes</h2>
            <div class="game-mode-picker">
              <div class="game-mode-options" role="group" aria-label="Game modes">
                <button type="button" data-menu-action="select-mode" data-mode="campaign" aria-pressed="${selectedGameMode === "campaign"}">Campaign</button>
                <button type="button" data-menu-action="select-mode" data-mode="skirmish" aria-pressed="${selectedGameMode === "skirmish"}">Skirmish</button>
                <button type="button" data-menu-action="select-mode" data-mode="events" aria-pressed="${selectedGameMode === "events"}">Events</button>
              </div>
              <section class="game-mode-description" aria-live="polite">
                <p class="eyebrow">SELECTED MODE</p>
                <h3>${modeCopy.title}</h3>
                <p>${modeCopy.description}</p>
                <button class="game-menu-primary" type="button" data-menu-action="${modeCopy.action}" ${modeCopy.action ? "" : "disabled"}>${modeCopy.actionLabel}</button>
              </section>
            </div>
            <button class="game-menu-back" type="button" data-menu-action="home">Back to menu</button>`
          : page === "skirmish"
            ? `
              <p class="eyebrow">QUICK PLAY</p>
              <h2 id="game-menu-title">Choose a battle</h2>
              <label class="game-menu-select">Battle
                <select data-menu-chapter>${selectableBattles}</select>
              </label>
              <p class="game-menu-lede">Existing progress for this chapter will be resumed when available.</p>
              <div class="game-menu-actions">
                <button class="game-menu-primary" type="button" data-menu-action="start-skirmish">Load battle</button>
                <button class="game-menu-back" type="button" data-menu-action="modes">Back to modes</button>
              </div>`
            : page === "saves"
              ? `
                <p class="eyebrow">CAMPAIGN RECORDS · ${saveManagerMode.toUpperCase()}</p>
                <h2 id="game-menu-title">${saveManagerMode === "copy" ? "Copy Data" : saveManagerMode === "erase" ? "Erase Data" : saveManagerMode === "new-game" ? "New Game · Choose a Slot" : "Load Game"}</h2>
                <div class="save-manager-layout">
                  <div class="save-slot-list" role="group" aria-label="Save slots">${saveSlotChoices}</div>
                  <section class="save-slot-detail" aria-live="polite">
                    <p class="save-slot-index">${escapeHtml(slotLabel(selectedSaveSlot))}</p>
                    <h3>${escapeHtml(selectedSummary?.guild?.guildName ?? (selectedSummary?.battle ? "Campaign data" : "— No data —"))}</h3>
                    ${selectedSummary?.battle
                      ? `<p>${escapeHtml(chapterById.get(selectedSummary.battle.state.chapterId)?.title ?? selectedSummary.battle.state.chapterId)} · Turn ${selectedSummary.battle.state.turn} · ${new Date(selectedSummary.battle.savedAt).toLocaleString()}</p>`
                      : selectedSummary?.guild
                        ? "<p>Guild data is available, but this slot has no battle record yet.</p>"
                        : "<p>This slot is empty.</p>"}
                    ${savePageActions}
                    <p class="save-slot-status" role="status">${escapeHtml(saveStatus.textContent ?? "")}</p>
                  </section>
                </div>`
              : page === "copy-confirm"
                ? `
                  <p class="eyebrow">COPY CAMPAIGN DATA</p>
                  <h2 id="game-menu-title">Replace ${escapeHtml(slotLabel(selectedSaveSlot))}?</h2>
                  <p class="game-menu-lede">This copies all chapter autosaves and guild progress from ${escapeHtml(slotLabel(copySourceSaveSlot))} into ${escapeHtml(slotLabel(selectedSaveSlot))}, replacing the destination slot.</p>
                  <div class="game-menu-actions">
                    <button class="game-menu-primary" type="button" data-menu-action="confirm-copy">Copy data</button>
                    <button class="game-menu-back" type="button" data-menu-action="save-manager">Cancel</button>
                  </div>`
                : page === "erase-confirm"
                  ? `
                    <p class="eyebrow">ERASE CAMPAIGN DATA</p>
                    <h2 id="game-menu-title">Erase ${escapeHtml(slotLabel(selectedSaveSlot))}?</h2>
                    <p class="game-menu-lede">This permanently removes the guild and every chapter autosave in this slot. Other save slots will be kept.</p>
                    <div class="game-menu-actions">
                      <button class="game-menu-primary game-menu-danger" type="button" data-menu-action="confirm-erase">Erase this slot</button>
                      <button class="game-menu-back" type="button" data-menu-action="save-manager">Cancel</button>
                    </div>`
                  : page === "save-confirm"
                    ? `
                      <p class="eyebrow">SAVE CAMPAIGN DATA</p>
                      <h2 id="game-menu-title">Save to ${escapeHtml(slotLabel(selectedSaveSlot))}?</h2>
                          <p class="game-menu-lede">${selectedSaveSlot === activeSaveSlot
                            ? "This updates the current chapter and guild in this slot. Other chapter autosaves remain intact."
                            : hasExistingCampaign
                              ? `This replaces ${escapeHtml(slotLabel(selectedSaveSlot))} with a copy of the current campaign in ${escapeHtml(slotLabel(activeSaveSlot))}.`
                              : `This replaces all existing campaign data in ${escapeHtml(slotLabel(selectedSaveSlot))}.`}</p>
                      <div class="game-menu-actions">
                        <button class="game-menu-primary" type="button" data-menu-action="confirm-save">Save current progress</button>
                        <button class="game-menu-back" type="button" data-menu-action="save-manager">Cancel</button>
                      </div>`
                    : page === "restart-confirm"
                      ? `
                        <p class="eyebrow">RESTART CHAPTER</p>
                        <h2 id="game-menu-title">Restart ${escapeHtml(activeMap.title)}?</h2>
                        <p class="game-menu-lede">The current battle progress in ${escapeHtml(slotLabel(activeSaveSlot))} will be replaced with a fresh start.</p>
                        <div class="game-menu-actions">
                          <button class="game-menu-primary" type="button" data-menu-action="confirm-restart">Restart chapter</button>
                          <button class="game-menu-back" type="button" data-menu-action="save-manager">Cancel</button>
                        </div>`
                      : page === "options"
                          ? `
                            <p class="eyebrow">FIELD OPTIONS</p>
                            <h2 id="game-menu-title">Pause &amp; options</h2>
                            <p class="game-menu-lede">The battle is paused while this menu is open.</p>
                            <div class="game-menu-actions game-menu-actions--stack">
                              <button class="game-menu-primary" type="button" data-menu-action="continue">Return to field</button>
                              <button type="button" data-menu-action="tutorial">How to Play</button>
                              <button type="button" data-menu-action="settings">Settings</button>
                              <button type="button" data-menu-action="save-and-home">Save &amp; return to main menu</button>
                            </div>`
                          : page === "tutorial"
                            ? `
                              <p class="eyebrow">HOW TO PLAY · FIELD GUIDE</p>
                              <h2 id="game-menu-title">How to Play</h2>
                              ${renderFieldGuideTopic()}`
                            : page === "character-create"
                              ? `
                                <p class="eyebrow">THE FIRST DAY · CHARACTER CREATION</p>
                                <h2 id="game-menu-title">Found your guild</h2>
                                <p class="game-menu-lede">Your leader travels with four established companions. Pick a race, one of the 17 documented classes, and a guild profession.</p>
                                <div class="character-creation-layout">
                                  <form class="character-creation-form" data-character-creation>
                                    <label>Leader name
                                      <input name="leader-name" type="text" maxlength="24" autocomplete="off" required placeholder="Name your character">
                                    </label>
                                    <label>Guild name
                                      <input name="guild-name" type="text" maxlength="32" autocomplete="off" required placeholder="Name your guild">
                                    </label>
                                    <label>Race
                                      <select name="race" required>${PLAYER_RACES.map((race) => `<option value="${race.id}">${race.name}</option>`).join("")}</select>
                                    </label>
                                    <label>Class
                                      <select name="class" required>${PLAYER_CLASSES.map((playerClass) => `<option value="${playerClass.id}">${playerClass.name}</option>`).join("")}</select>
                                    </label>
                                    <label>Subclass
                                      <select name="subclass" required>${GUILD_SUBCLASSES.map((subclass) => `<option value="${escapeHtml(subclass)}">${escapeHtml(subclass)}</option>`).join("")}</select>
                                    </label>
                                    ${hasExistingCampaign ? `<label class="character-creation-overwrite"><input name="confirm-overwrite" type="checkbox" required><span>This replaces the campaign in ${escapeHtml(slotLabel(activeSaveSlot))} only.</span></label>` : ""}
                                    <p class="character-creation-note">New recruits receive a random name, race, class, subclass, and two traits. Trait effects are planned but not yet active.</p>
                                    <p class="character-creation-error" data-creation-error role="alert"></p>
                                    <div class="game-menu-actions">
                                      <button class="game-menu-primary" type="submit">Begin Chapter 1</button>
                                      <button class="game-menu-back" type="button" data-menu-action="home">Cancel</button>
                                    </div>
                                  </form>
                                  ${renderCharacterPreview(PLAYER_RACES[0].id, PLAYER_CLASSES[0].id)}
                                </div>`
                              : `
                                <p class="eyebrow">PREFERENCES</p>
                                <h2 id="game-menu-title">Settings</h2>
                                <label class="game-menu-setting">
                                  <input type="checkbox" data-setting-motion ${reducedInterfaceMotion ? "checked" : ""}>
                                  <span><strong>Reduce interface motion</strong><small>Limit decorative transitions in menus and panels.</small></span>
                                </label>
                                <label class="game-menu-setting">
                                  <input type="checkbox" data-setting-large-ui ${largeInterface ? "checked" : ""}>
                                  <span><strong>Larger interface</strong><small>Increase battlefield labels and control text for easier reading.</small></span>
                                </label>
                                <p class="game-menu-footnote">This preference applies for the current session.</p>
                                <button class="game-menu-back" type="button" data-menu-action="home">Back to menu</button>`;
    gameMenuContent.innerHTML = `
      <section class="game-menu-page game-menu-page--${page}">
        ${content}
      </section>`;
  }

  function openGameMenu(page: GameMenuPage): void {
    if (outcomeDialog.open) outcomeDialog.close();
    renderGameMenu(page);
    setActivePage("game-menu");
    gameMenuContent.querySelector<HTMLButtonElement>("button")?.focus();
  }

  async function refreshSaveSlotSummaries(): Promise<void> {
    saveSlotSummaries = await listSaveSlots();
    const activeSummary = saveSlotSummaries.find((summary) => summary.id === activeSaveSlot);
    hasExistingCampaign = Boolean(activeSummary?.battle || activeSummary?.guild);
  }

  function openSaveManager(mode: SaveManagerMode, initialSlot = activeSaveSlot): void {
    saveManagerMode = mode;
    selectedSaveSlot = initialSlot;
    copySourceSaveSlot = activeSaveSlot;
    openGameMenu("saves");
    void refreshSaveSlotSummaries()
      .then(() => {
        if (activePage === "game-menu") renderGameMenu("saves");
      })
      .catch((error: unknown) => {
        const detail = error instanceof Error ? error.message : String(error);
        saveStatus.textContent = `Unable to read save slots: ${detail}`;
        console.error("Wardfire could not list save slots.", error);
        if (activePage === "game-menu") renderGameMenu("saves");
      });
  }

  async function loadSaveSlot(slot: SaveSlotId): Promise<void> {
    await Promise.all([saveQueue, guildSaveQueue]);
    const [savedGuild, savedBattle] = await Promise.all([loadGuild(slot), loadLatestBattle(slot)]);
    if (!savedGuild && !savedBattle) {
      saveStatus.textContent = `${slotLabelForUi(slot)} is empty.`;
      renderGameMenu("saves");
      return;
    }
    rememberSaveSlot(slot);
    guildState = savedGuild ?? createGuildState(initialRoster);
    if (savedBattle) {
      const savedMap = chapterById.get(savedBattle.state.chapterId);
      if (!savedMap) {
        throw new Error(`The save slot references unknown chapter "${savedBattle.state.chapterId}".`);
      }
      activeMap = savedMap;
      state = savedBattle.state;
      view.setMap(activeMap);
      message = `Restored ${activeMap.title} from ${slot}.`;
      saveStatus.textContent = `Restored · ${new Date(savedBattle.savedAt).toLocaleString()}`;
    } else {
      activeMap = chapterOne;
      state = createGuildBattleState(chapterOne);
      view.setMap(activeMap);
      message = `${guildState.guildName} is ready to begin Chapter 1.`;
      saveStatus.textContent = "Guild loaded · no battle autosave";
    }
    chapterSelect.value = activeMap.id;
    selectedWorldLocationId = guildState.currentLocationId;
    hasExistingCampaign = true;
    setActivePage(null);
    render();
    if (state.phase === "enemy") void resolveEnemyPhase(false);
    canvas.focus({ preventScroll: true });
  }

  function slotLabelForUi(slot: SaveSlotId): string {
    return `Save ${SAVE_SLOT_IDS.indexOf(slot) + 1}`;
  }

  async function beginNewCampaign(form: HTMLFormElement): Promise<void> {
    const formData = new FormData(form);
    const leaderName = String(formData.get("leader-name") ?? "").trim();
    const guildName = String(formData.get("guild-name") ?? "").trim();
    const race = PLAYER_RACES.find((option) => option.id === formData.get("race"));
    const playerClass = PLAYER_CLASSES.find((option) => option.id === formData.get("class"));
    const subclass = GUILD_SUBCLASSES.find((option) => option === formData.get("subclass"));
    const error = gameMenuContent.querySelector<HTMLElement>("[data-creation-error]");
    if (!leaderName || !guildName || !race || !playerClass || !subclass) {
      if (error) error.textContent = "Enter both names and choose a valid race, class, and subclass.";
      return;
    }

    try {
      await Promise.all([saveQueue, guildSaveQueue]);
      if (hasExistingCampaign) await deleteSaveSlot(activeSaveSlot);
      const leaderId = "guild-leader";
      const leaderProfile = derivePlayerCombatStats({
        id: leaderId,
        name: leaderName,
        race: race.id,
        classId: playerClass.id,
        className: playerClass.name,
        level: 1,
        position: { x: 0, y: 0 },
      });
      const leader: GuildUnit = {
        id: leaderId,
        name: leaderName,
        race: race.id,
        classId: playerClass.id,
        className: playerClass.name,
        level: 1,
        experience: 0,
        masteryPoints: 0,
        charisma: leaderProfile.charisma,
        subclass,
        personalityTrait: PERSONALITY_TRAITS[Math.floor(Math.random() * PERSONALITY_TRAITS.length)]!,
        backgroundTrait: BACKGROUND_TRAITS[Math.floor(Math.random() * BACKGROUND_TRAITS.length)]!,
        state: "idle",
        equipment: [],
      };
      guildState = createGuildState([...initialRoster, leader], {
        guildName,
        leaderId,
      });
      activeMap = chapterOne;
      state = createGuildBattleState(chapterOne);
      selectedEnemyId = null;
      selectedUnitId = null;
      selectedTargetId = null;
      selectedSkillId = null;
      selectedItemId = null;
      mode = "inspect";
      retreated = false;
      view.setMap(activeMap);
      chapterSelect.value = chapterOne.id;
      selectedWorldLocationId = guildState.currentLocationId;
      await saveBattleAndGuild(state, guildState, activeSaveSlot);
      hasExistingCampaign = true;
      gameMenuIntent = "play";
      setActivePage(null);
      message = `${guildName} begins its first Chapter 1 battle.`;
      saveStatus.textContent = `Campaign created · ${guildName}`;
      render();
      canvas.focus({ preventScroll: true });
    } catch (caught: unknown) {
      const detail = caught instanceof Error ? caught.message : String(caught);
      if (error) error.textContent = `Could not create the campaign: ${detail}`;
      console.error("Wardfire could not create the campaign.", caught);
    }
  }

  gameMenuContent.addEventListener("input", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.name !== "leader-name") {
      return;
    }
    const form = input.closest<HTMLFormElement>("[data-character-creation]");
    if (form) {
      updateCharacterPreviewName(form);
    }
  });

  gameMenuContent.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches("[data-character-creation]")) return;
    event.preventDefault();
    void beginNewCampaign(form);
  });

  async function saveAndReturnHome(): Promise<void> {
    try {
      await Promise.all([saveQueue, guildSaveQueue]);
      await saveBattleAndGuild(state, guildState, activeSaveSlot);
      saveStatus.textContent = `Saved · ${new Date().toLocaleTimeString()}`;
      renderGameMenu("home");
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      saveStatus.textContent = `Save failed: ${detail}`;
      message = `Battle state could not be saved: ${detail}`;
      renderGameMenu("saves");
    }
  }

  function openCampaignNode(nodeId: string): void {
    const node = FULL_CAMPAIGN_NODES.find((candidate) => candidate.id === nodeId);
    if (!node) return;
    campaignDetailContent.innerHTML = `
      <p class="eyebrow">CHAPTER ${String(node.chapterNumber).padStart(2, "0")} · OPENING SCENE</p>
      <h2 id="campaign-detail-title">${escapeHtml(node.title)}</h2>
      <p>${escapeHtml(node.openingScene)}</p>
      <button type="button" data-action="start-campaign-node" data-node-id="${node.id}">Prepare for battle</button>`;
    setActivePage("campaign-detail");
  }

  function openSideMission(sideId: string): void {
    const side = SIDE_MISSION_NODES.find((candidate) => candidate.id === sideId);
    if (!side) return;
    campaignDetailContent.innerHTML = `
      <p class="eyebrow">SIDE MISSION · ${escapeHtml(side.region.replace("-", " ").toUpperCase())}</p>
      <h2 id="campaign-detail-title">${escapeHtml(side.title)}</h2>
      <p>${escapeHtml(side.objective)} · Reward: ${escapeHtml(side.reward)}</p>
      <button type="button" data-action="start-side-mission" data-side-id="${side.id}">Prepare for battle</button>`;
    setActivePage("campaign-detail");
  }

  function renderGuildHall(): void {
    if (guildState.roster.length <= 6) guildRosterSearch = "";
    const expandedEquipmentIds = new Set(
      Array.from(
        guildContent.querySelectorAll<HTMLDetailsElement>(".guild-card-equipment[open]"),
        (details) => details.dataset.unitId,
      ).filter((unitId): unitId is string => unitId !== undefined),
    );
    const selectedGuildUnit = guildState.roster.find((unit) =>
      unit.id === selectedGuildUnitId,
    ) ?? guildState.roster.find((unit) => guildState.squadIds.includes(unit.id)) ??
      guildState.roster[0];
    selectedGuildUnitId = selectedGuildUnit?.id ?? null;
    const rank = getGuildRank(guildState.reputation);
    const currentGuildRegion = activeGuildRegion;
    const rareConsumablesAvailable = isGuildRareConsumableShopOpen(currentGuildRegion);
    const settlementStanding = getGuildSettlementStanding(
      guildState.settlementFavors[currentGuildRegion],
    );
    const settlementDiscount = getGuildShopDiscountPercent(guildState, currentGuildRegion);
    const settlementDeal = getGuildSettlementDeal(guildState, currentGuildRegion);
    const hasBonusStock = hasGuildSettlementBonusStock(guildState, currentGuildRegion);
    const hasCaregiver = guildState.roster.some((unit) =>
      unit.state !== "on-dispatch" &&
      ["maid", "butler"].includes(unit.subclass.toLowerCase()),
    );
    const recoveryAvailable = guildState.completedBattles > guildState.lastWoundedRecoveryBattle;
    const rosterEntries = guildState.roster.map((unit) => {
      const selected = guildState.squadIds.includes(unit.id);
      const focused = unit.id === selectedGuildUnitId;
      const supportSelected = guildState.campSupportIds.includes(unit.id);
      const stateLabel = unit.state === "on-dispatch"
        ? "On dispatch"
        : unit.state === "wounded"
          ? "Wounded"
          : selected ? "Deployed"
            : supportSelected ? "Camp support"
              : "Idle";
      const accessoryCount = unit.equipment.filter((id) =>
        EQUIPMENT.find((item) => item.id === id)?.slot === "accessory",
      ).length;
      const ownedEquipmentOptions = EQUIPMENT
        .filter((item) =>
          canEquipGuildEquipment(unit, item) &&
          guildState.ownedEquipment.includes(item.id),
        );
      const equipmentRows = ownedEquipmentOptions
        .map((item) => {
          const equipped = unit.equipment.includes(item.id);
          const accessorySlotsFull = item.slot === "accessory" && accessoryCount >= 3;
          const passive = item.passiveId
            ? `<small class="guild-equipment-passive">Passive: ${escapeHtml(EQUIPMENT_PASSIVE_DESCRIPTIONS[item.passiveId])}</small>`
            : "";
          return `<button type="button" data-guild-action="equip" data-unit-id="${unit.id}" data-equipment-id="${item.id}"${equipped || accessorySlotsFull ? " disabled" : ""}>${equipped ? "Equipped" : accessorySlotsFull ? "Accessory slots full" : `Equip ${escapeHtml(item.name)}`}</button>${passive}`;
        }).join("");
      const equipmentControl = ownedEquipmentOptions.length
        ? `<details class="guild-card-equipment" data-unit-id="${escapeHtml(unit.id)}"${expandedEquipmentIds.has(unit.id) ? " open" : ""}>
            <summary>Manage equipment · ${ownedEquipmentOptions.length}</summary>
            <div class="guild-equipment-options">${equipmentRows}</div>
          </details>`
        : `<small class="guild-unowned">No owned gear this unit can equip.</small>`;
      const recoveryControl = unit.state === "wounded"
        ? `<button type="button" data-guild-action="recover-wounded" data-unit-id="${escapeHtml(unit.id)}"${!hasCaregiver || !recoveryAvailable ? " disabled" : ""}>${!hasCaregiver ? "Requires Maid / Butler" : recoveryAvailable ? "Recover" : "Used this camp"}</button>`
        : "";
      const supportControl = unit.state === "idle" && !selected
        ? `<button type="button" data-guild-action="camp-support" data-unit-id="${escapeHtml(unit.id)}"${!supportSelected && guildState.campSupportIds.length >= FIELD_CAMP_SUPPORT_SLOTS ? " disabled" : ""}>${supportSelected ? "Remove camp support" : "Assign camp support"}</button>`
        : "";
      const removeControl = unit.state !== "on-dispatch" && guildState.roster.length > 1
        && unit.id !== guildState.leaderId
        ? `<button type="button" data-guild-action="remove-member" data-unit-id="${escapeHtml(unit.id)}"${selected && guildState.squadIds.length <= 1 ? " disabled" : ""}>Remove member</button>`
        : "";
      const promotionOptions = getPromotionOptions(unit.classId);
      const promotionControl = unit.promotion
        ? `<p>Promoted: ${escapeHtml(unit.promotion.promotedClassName)} · ${escapeHtml(unit.promotion.path)}${unit.promotion.element ? ` · ${escapeHtml(unit.promotion.element)}` : ""}</p>`
        : unit.level >= PROMOTION_LEVEL
          ? `<label>Promotion path
              <select data-promotion-path data-unit-id="${escapeHtml(unit.id)}">
                ${promotionOptions.map((option) => `<option value="${option.path}">${escapeHtml(option.path)} · ${escapeHtml(option.promotedClassName)}</option>`).join("")}
              </select>
            </label>
            ${promotionOptions.some((option) => option.requiresElement)
              ? `<label>Element
                  <select data-promotion-element data-unit-id="${escapeHtml(unit.id)}">
                    ${PROMOTION_ELEMENTS.map((element) => `<option value="${element}">${escapeHtml(element)}</option>`).join("")}
                  </select>
                </label>`
              : ""}
            <button type="button" data-guild-action="promote" data-unit-id="${escapeHtml(unit.id)}"${unit.state === "on-dispatch" ? " disabled" : ""}>${unit.state === "on-dispatch" ? "Return from dispatch to promote" : "Promote"}</button>`
          : "";
      const classEntry = PLAYER_CLASSES.find((candidate) => candidate.id === unit.classId);
      const row = `
        <button type="button" class="guild-roster-option${focused ? " is-selected" : ""}"
          data-guild-roster-item
          data-guild-roster-search="${escapeHtml(`${unit.name} ${unit.className} ${unit.subclass} ${stateLabel} ${unit.level}`.toLowerCase())}"
          data-guild-select-unit="${escapeHtml(unit.id)}"
          aria-pressed="${focused}">
          <img src="${escapeHtml(getCharacterPreviewUrl(unit.race))}" alt="">
          <span><strong>${escapeHtml(unit.name)}</strong><small>Lv ${unit.level} · ${escapeHtml(unit.className)}</small></span>
          <small class="guild-roster-option-state">${escapeHtml(stateLabel)}</small>
        </button>`;
      const profile = `
        <article class="guild-roster-profile" data-guild-unit-details="${escapeHtml(unit.id)}">
          <header class="guild-roster-profile-header">
            <div class="guild-roster-portrait">
              <img src="${escapeHtml(getCharacterPreviewUrl(unit.race))}" alt="${escapeHtml(`${unit.race} character sprite`)}">
              ${classEntry ? `<span><img src="${escapeHtml(getClassEmblemUrl(classEntry.id))}" alt="${escapeHtml(`${unit.className} emblem`)}"></span>` : ""}
            </div>
            <div>
              <p class="eyebrow">${unit.id === guildState.leaderId ? "GUILD LEADER" : escapeHtml(unit.className.toUpperCase())}</p>
              <h3>${escapeHtml(unit.name)}</h3>
              <p>Lv ${unit.level} · ${escapeHtml(unit.subclass)} · ${escapeHtml(stateLabel)}</p>
            </div>
          </header>
          <div class="guild-roster-profile-facts">
            <p><span>Race</span><strong>${escapeHtml(unit.race)}</strong></p>
            <p><span>Mastery</span><strong>${unit.masteryPoints} points</strong></p>
            <p class="guild-equipment"><span>Equipment</span><strong>${unit.equipment.length ? unit.equipment.map((id) => escapeHtml(EQUIPMENT.find((item) => item.id === id)?.name ?? id)).join(", ") : "None equipped"}</strong></p>
            ${unit.personalityTrait || unit.backgroundTrait
              ? `<p class="guild-roster-profile-traits"><span>Traits</span><strong>${[unit.personalityTrait, unit.backgroundTrait].filter((trait) => trait !== undefined).map(escapeHtml).join(" · ")}</strong></p>`
              : ""}
          </div>
          <div class="guild-card-actions">
            <button type="button" data-guild-action="squad" data-unit-id="${escapeHtml(unit.id)}"${unit.id === guildState.leaderId || unit.state === "on-dispatch" || (unit.state === "wounded" && !selected) ? " disabled" : ""}>${unit.id === guildState.leaderId ? "Guild leader" : selected ? "Remove from squad" : "Add to squad"}</button>
            ${supportControl}
            ${removeControl}
            ${recoveryControl}
            ${promotionControl}
            ${equipmentControl}
          </div>
        </article>`;
      return { row, profile };
    });
    const rosterRows = rosterEntries.map((entry) => entry.row).join("");
    const selectedProfile = rosterEntries[
      guildState.roster.findIndex((unit) => unit.id === selectedGuildUnitId)
    ]?.profile ?? `<p class="guild-roster-empty">No guild members are available.</p>`;
    const materials = Object.entries(guildState.materials)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => {
        const sellPrice = getGuildMaterialSellPrice(id);
        const sellControl = sellPrice === undefined
          ? "<small>Not priced</small>"
          : `<button type="button" data-guild-action="sell-material" data-material-id="${escapeHtml(id)}">Sell 1 · ${sellPrice} gold</button>`;
        return `
        <li><span>${escapeHtml(id.replaceAll("_", " "))}</span><b>${count}</b>
          ${sellControl}
        </li>`;
      }).join("");
    const dispatches = guildState.dispatches.map((dispatch) =>
      `<li><b>${escapeHtml(dispatch.name)}</b><span>${escapeHtml(GUILD_REGIONS[dispatch.region].name)} · ${dispatch.battlesRemaining}/${dispatch.duration} battles · ${escapeHtml(dispatch.reward)}</span></li>`,
    ).join("");
    const questBoardRows = guildState.questBoard.map((offer) => {
      const quest = getGuildQuestById(offer.definitionId);
      if (!quest) {
        throw new Error(`No quest definition exists for offer "${offer.instanceId}".`);
      }
      const inProgress = Boolean(offer.acceptedDispatchId);
      return `
        <details class="guild-contract">
          <summary>${escapeHtml(quest.title)}</summary>
          <div class="guild-contract-details">
            <p>${escapeHtml(quest.tier)} · ${quest.duration} battle${quest.duration === 1 ? "" : "s"} · ${quest.minimumUnits}–${quest.maximumUnits} units · average Lv ${quest.minimumAverageLevel}${quest.requiredSubclass ? ` · requires ${escapeHtml(quest.requiredSubclass)}` : ""}${quest.preferredSubclass ? ` · bonus for ${escapeHtml(quest.preferredSubclass)}` : ""} · expires in ${offer.expiresIn} battle${offer.expiresIn === 1 ? "" : "s"}</p>
            <button type="button" data-guild-action="accept-quest" data-quest-offer-id="${escapeHtml(offer.instanceId)}"${inProgress ? " disabled" : ""}>${inProgress ? "In progress" : "Accept"}</button>
          </div>
        </details>`;
    }).join("");
    const equipmentCraftRows = EQUIPMENT_RECIPES.map((recipe) => {
      const equipment = EQUIPMENT.find((item) => item.id === recipe.equipmentId);
      if (!equipment) {
        throw new Error(`No equipment definition exists for recipe "${recipe.equipmentId}".`);
      }
      const hasCrafter = guildState.roster.some((unit) =>
        unit.state !== "on-dispatch" &&
        recipe.crafterSubclasses.includes(unit.subclass.toLowerCase()),
      );
      const hasMaterials = Object.entries(recipe.materials).every(([materialId, count]) =>
        (guildState.materials[materialId] ?? 0) >= count,
      );
      const hasBlueprints = Object.entries(recipe.blueprints ?? {}).every(([id, count]) =>
        (guildState.inventory[id] ?? 0) >= count,
      );
      const owned = guildState.ownedEquipment.includes(equipment.id);
      const requirements = Object.entries(recipe.materials)
        .map(([materialId, count]) => `${count} ${materialId.replaceAll("_", " ")}`)
        .join(" + ");
      const blueprintRequirements = Object.entries(recipe.blueprints ?? {})
        .map(([id, count]) => `${count} ${id.replaceAll("_", " ")}`)
        .join(" + ");
      const crafterNames = recipe.crafterSubclasses
        .map((subclass) => `${subclass[0]?.toUpperCase() ?? ""}${subclass.slice(1)}`)
        .join(", ");
      const actionLabel = owned
        ? "Owned"
        : !hasCrafter
          ? `Requires ${crafterNames}`
          : !hasMaterials
            ? "Missing materials"
            : !hasBlueprints
              ? "Missing blueprint"
            : guildState.gold < recipe.goldFee
              ? "Not enough gold"
              : "Craft";
      return `
        <details class="guild-recipe">
          <summary>${escapeHtml(equipment.name)}</summary>
          <div class="guild-recipe-details">
            <div>
              <p>${equipment.rarity ? `${escapeHtml(equipment.rarity)} · ` : ""}${escapeHtml(requirements)}${blueprintRequirements ? ` + ${escapeHtml(blueprintRequirements)}` : ""} · ${recipe.goldFee} gold</p>
              ${equipment.passiveId ? `<small class="guild-equipment-passive">Passive: ${escapeHtml(EQUIPMENT_PASSIVE_DESCRIPTIONS[equipment.passiveId])}</small>` : ""}
            </div>
            <button type="button" data-guild-action="craft-equipment" data-equipment-id="${equipment.id}" ${owned || !hasCrafter || !hasMaterials || !hasBlueprints || guildState.gold < recipe.goldFee ? "disabled" : ""}>${actionLabel}</button>
          </div>
        </details>`;
    }).join("");
    const consumableCraftRows = CONSUMABLE_RECIPES.map((recipe) => {
      const item = LIMITED_CONSUMABLE_SHOP_STOCK.find((candidate) =>
        candidate.id === recipe.itemId,
      );
      if (!item) {
        throw new Error(`No shop definition exists for recipe "${recipe.itemId}".`);
      }
      const hasCrafter = guildState.roster.some((unit) =>
        unit.state !== "on-dispatch" &&
        recipe.crafterSubclasses.includes(unit.subclass.toLowerCase()),
      );
      const hasMaterials = Object.entries(recipe.materials).every(([materialId, count]) =>
        (guildState.materials[materialId] ?? 0) >= count,
      );
      const requirements = Object.entries(recipe.materials)
        .map(([materialId, count]) => `${count} ${materialId.replaceAll("_", " ")}`)
        .join(" + ");
      const crafterNames = recipe.crafterSubclasses
        .map((subclass) => `${subclass[0]?.toUpperCase() ?? ""}${subclass.slice(1)}`)
        .join(", ");
      const actionLabel = !hasCrafter
        ? `Requires ${crafterNames}`
        : !hasMaterials
          ? "Missing materials"
          : guildState.gold < recipe.goldFee
            ? "Not enough gold"
            : "Craft";
      return `
        <details class="guild-recipe">
          <summary>${escapeHtml(item.name)}</summary>
          <div class="guild-recipe-details">
            <p>${escapeHtml(requirements)} · ${recipe.goldFee} gold</p>
            <button type="button" data-guild-action="craft-consumable" data-item-id="${recipe.itemId}" ${!hasCrafter || !hasMaterials || guildState.gold < recipe.goldFee ? "disabled" : ""}>${actionLabel}</button>
          </div>
        </details>`;
    }).join("");
    const idleUnits = guildState.roster.filter((unit) =>
      unit.state === "idle" &&
      !guildState.squadIds.includes(unit.id) &&
      !guildState.campSupportIds.includes(unit.id),
    );
    const hasIdleDiplomat = idleUnits.some((unit) => unit.subclass.toLowerCase() === "diplomat");
    const hasIdleAppraiser = idleUnits.some((unit) => unit.subclass.toLowerCase() === "appraiser");
    const maxDispatchDuration = rank.rank >= 3 ? 4 : rank.rank === 2 ? 3 : 2;
    const durationOptions = Array.from({ length: maxDispatchDuration }, (_, index) => {
      const duration = index + 1;
      const durationName = ["Quick", "Standard", "Long", "Expedition"][index];
      return `<option value="${duration}">${durationName} · ${duration} battle${duration === 1 ? "" : "s"}</option>`;
    }).join("");
    const dispatchControls = `
      <div class="guild-dispatch-unit">
        <span>Choose 1–3 idle units for a dispatch</span>
        <fieldset class="guild-dispatch-crew" aria-label="Dispatch crew">
          ${idleUnits.map((unit) => `
            <label>
              <input type="checkbox" data-dispatch-unit value="${escapeHtml(unit.id)}">
              ${escapeHtml(unit.name)}
            </label>`).join("")}
        </fieldset>
        <select data-dispatch-type aria-label="Dispatch type">
          <option value="mining">Mining</option>
          <option value="hunting">Hunting</option>
          <option value="foraging">Foraging</option>
          <option value="fishing">Fishing</option>
          <option value="training">Training</option>
          <option value="trade">Trade</option>
          <option value="performance">Performance</option>
          <option value="gambling">Gambling Den</option>
          <option value="diplomacy" ${rank.rank < 2 || !hasIdleDiplomat ? "disabled" : ""}>Diplomacy · Rank 2, Diplomat required</option>
          <option value="recon">Recon</option>
          <option value="research">Research</option>
          <option value="appraisal" ${!hasIdleAppraiser ? "disabled" : ""}>Appraisal · Appraiser required</option>
        </select>
        <select data-dispatch-duration aria-label="Dispatch duration">${durationOptions}</select>
        <fieldset data-research-targets hidden aria-label="Research targets">
          ${CODEX_TAGS.map((tag) => `<label><input type="checkbox" data-research-tag value="${tag}">${tag}</label>`).join("")}
        </fieldset>
        <button type="button" data-guild-action="dispatch" disabled>Send</button>
        <span data-dispatch-selection-status role="status">${guildState.dispatches.length >= rank.dispatchSlots ? "All dispatch slots are in use." : "Select 1–3 units to enable dispatch."}</span>
      </div>`;
    const shopMarkup = `
      <p class="eyebrow">GUILD SHOP · ${escapeHtml(GUILD_REGIONS[currentGuildRegion].name.toUpperCase())}</p>
      <div class="guild-shop-row"><span>Potion · ${getGuildShopPrice(guildState, currentGuildRegion, 45)} gold${settlementDiscount ? ` · ${settlementDiscount}% settlement discount` : ""}</span><button type="button" data-guild-action="buy-potion" ${guildState.gold < getGuildShopPrice(guildState, currentGuildRegion, 45) ? "disabled" : ""}>Buy</button></div>
      ${LIMITED_CONSUMABLE_SHOP_STOCK.map(({ id, name, price }) => {
        const stock = guildState.limitedConsumableStock[id] ?? 0;
        const canUseBonusStock = stock === 0 && hasBonusStock && rareConsumablesAvailable;
        const priceAfterDiscount = getGuildShopPrice(guildState, currentGuildRegion, price);
        return `<div class="guild-shop-row"><span>${escapeHtml(name)} · ${priceAfterDiscount} gold · ${rareConsumablesAvailable ? `${stock} left${canUseBonusStock ? " + 1 settlement slot" : ""}` : "available from Sunken Dungeon onward"}</span><button type="button" data-guild-action="buy-consumable" data-item-id="${id}" ${!rareConsumablesAvailable || (stock < 1 && !canUseBonusStock) || guildState.gold < priceAfterDiscount ? "disabled" : ""}>${!rareConsumablesAvailable ? "Unavailable" : stock < 1 ? canUseBonusStock ? "Buy +1" : "Sold out" : "Buy"}</button></div>`;
      }).join("")}
      <details class="guild-shop-group"><summary>Materials</summary>
        ${MATERIAL_SHOP_STOCK.map((item) => {
          const price = getGuildShopPrice(guildState, currentGuildRegion, item.price);
          return `<div class="guild-shop-row"><span>${escapeHtml(item.name)} · ${price} gold</span><button type="button" data-guild-action="buy-material" data-material-id="${item.id}" ${guildState.gold < price ? "disabled" : ""}>Buy</button></div>`;
        }).join("")}
        <p class="eyebrow guild-spacer">LIMITED STOCK</p>
        ${LIMITED_MATERIAL_SHOP_STOCK.map((item) => {
          const remaining = guildState.limitedShopStock[item.id];
          const soldOut = remaining === 0;
          const canUseBonusStock = soldOut && hasBonusStock;
          const price = getGuildShopPrice(guildState, currentGuildRegion, item.price);
          return `<div class="guild-shop-row"><span>${escapeHtml(item.name)} · ${price} gold · ${remaining} left${canUseBonusStock ? " + 1 settlement slot" : ""}</span><button type="button" data-guild-action="buy-material" data-material-id="${item.id}" ${soldOut && !canUseBonusStock || guildState.gold < price ? "disabled" : ""}>${soldOut ? canUseBonusStock ? "Buy +1" : "Sold out" : "Buy"}</button></div>`;
        }).join("")}
      </details>
      <details class="guild-shop-group"><summary>Equipment</summary>
        ${EQUIPMENT.map((item) => {
          const price = getGuildShopPrice(guildState, currentGuildRegion, item.price);
          return `<div class="guild-shop-row"><span>${escapeHtml(item.name)}${item.rarity ? ` · ${item.rarity}` : ""} · ${item.shopAvailable === false ? "Craft only" : `${price} gold`}${item.passiveId ? `<small class="guild-equipment-passive">Passive: ${escapeHtml(EQUIPMENT_PASSIVE_DESCRIPTIONS[item.passiveId])}</small>` : ""}</span><button type="button" data-guild-action="buy-equipment" data-equipment-id="${item.id}" ${item.shopAvailable === false || guildState.ownedEquipment.includes(item.id) || guildState.gold < price ? "disabled" : ""}>${guildState.ownedEquipment.includes(item.id) ? "Owned" : item.shopAvailable === false ? "Craft only" : "Buy"}</button></div>`;
        }).join("")}
      </details>
      <p class="eyebrow guild-spacer">SETTLEMENT DEAL</p>
      ${settlementDeal
        ? `<div class="guild-shop-row"><span>${escapeHtml(settlementDeal.name)} · ${settlementDeal.price} gold · one per visit</span><button type="button" data-guild-action="buy-settlement-deal" ${guildState.gold < settlementDeal.price ? "disabled" : ""}>Buy deal</button></div>`
        : settlementStanding < 2
          ? "<p>Reach Standing 2 (3 Favors) to unlock a discounted rare item and +1 limited-stock slot per visit.</p>"
          : "<p>Settlement deal already claimed this visit.</p>"}`;
    const storageSupplyRows = [
      { id: "potion", name: "Potion" },
      ...LIMITED_CONSUMABLE_SHOP_STOCK,
    ].map(({ id, name }) => {
      const inStorage = guildState.inventory[id] ?? 0;
      const carried = guildState.carriedSupplies[id] ?? 0;
      return `<div class="guild-shop-row guild-storage-supply-row"><span>${escapeHtml(name)} · Storage ${inStorage} · Carried ${carried}</span><button type="button" data-guild-action="supply-transfer" data-item-id="${id}" data-transfer-direction="to-party" ${inStorage < 1 ? "disabled" : ""}>Pack 1</button><button type="button" data-guild-action="supply-transfer" data-item-id="${id}" data-transfer-direction="to-storage" ${carried < 1 ? "disabled" : ""}>Store 1</button></div>`;
    }).join("");
    const storedConsumableCount = [
      "potion",
      ...LIMITED_CONSUMABLE_SHOP_STOCK.map((item) => item.id),
    ].reduce((total, id) => total + (guildState.inventory[id] ?? 0), 0);
    const consumableIds = new Set([
      "potion",
      ...LIMITED_CONSUMABLE_SHOP_STOCK.map((item) => item.id),
    ]);
    const otherInventoryItems = Object.entries(guildState.inventory)
      .filter(([id, count]) => count > 0 && !consumableIds.has(id) && id !== "curio");
    const otherInventoryCount = otherInventoryItems.reduce((total, [, count]) => total + count, 0);
    const curioCount = guildState.inventory.curio ?? 0;
    const storedMaterialCount = Object.values(guildState.materials)
      .reduce((total, count) => total + count, 0);
    const otherInventoryRows = otherInventoryItems
      .map(([id, count]) => `<li>${escapeHtml(id.replaceAll("_", " "))} × ${count}</li>`)
      .join("");
    const inventoryMarkup = `
      <p class="eyebrow">GUILD STORAGE · CITY ACCESS ONLY</p>
      <div class="guild-resource-grid">
        <details class="guild-shop-group" open>
          <summary>Consumables · ${storedConsumableCount} stored</summary>
          <p>Pack supplies before leaving the city; only carried supplies enter battle.</p>
          ${storageSupplyRows}
        </details>
        <details class="guild-shop-group">
          <summary>Materials · ${storedMaterialCount}</summary>
          <ul class="guild-materials">${materials || "<li>Materials storage is empty.</li>"}</ul>
        </details>
        <details class="guild-shop-group">
          <summary>Other items · ${otherInventoryCount + curioCount}</summary>
          <ul class="guild-storage-items">
            ${otherInventoryRows || ""}
            ${curioCount > 0 ? `<li><span>Curios × ${curioCount}</span><div><button type="button" data-guild-action="sell-curio">Sell 1</button><button type="button" data-guild-action="open-curio">Open 1</button></div></li>` : ""}
            ${otherInventoryCount + curioCount === 0 ? "<li>Other storage is empty.</li>" : ""}
          </ul>
        </details>
        <details class="guild-shop-group">
          <summary>Codex · ${guildState.codexTags.length} entries</summary>
          <p>${guildState.codexTags.length ? guildState.codexTags.map(escapeHtml).join(" · ") : "No discoveries recorded yet."}</p>
        </details>
      </div>`;
    const craftingMarkup = `
      <p class="eyebrow">GUILD WORKSHOP</p>
      <div class="guild-resource-grid">
        <details class="guild-shop-group" open>
          <summary>Consumables · ${CONSUMABLE_RECIPES.length + 1} recipes</summary>
          <div class="guild-recipe-list">
            <details class="guild-recipe">
              <summary>Potion</summary>
              <div class="guild-recipe-details">
                <p>1 Field Herb · 1 Clean Water · 5 gold</p>
                <button type="button" data-guild-action="craft-potion" ${guildState.gold < 5 || (guildState.materials.field_herb ?? 0) < 1 || (guildState.materials.clean_water ?? 0) < 1 ? "disabled" : ""}>Craft</button>
              </div>
            </details>
            ${consumableCraftRows}
          </div>
        </details>
        <details class="guild-shop-group">
          <summary>Equipment · ${EQUIPMENT_RECIPES.length} recipes</summary>
          <div class="guild-recipe-list">${equipmentCraftRows}</div>
        </details>
      </div>`;
    const dispatchMarkup = `
      <p class="eyebrow">DISPATCH BOARD · ${escapeHtml(GUILD_REGIONS[guildState.questBoardRegion].name.toUpperCase())}</p>
      <p>${guildState.dispatches.length}/${rank.dispatchSlots} dispatch slots in use · ${idleUnits.length} idle members available</p>
      <div class="guild-resource-grid guild-dispatch-groups">
        <details class="guild-shop-group" open>
          <summary>Contracts · ${guildState.questBoard.length}</summary>
          <p>Choose a crew in Start a dispatch to accept a matching contract. Rewards arrive when the dispatch returns.</p>
          <div class="guild-quest-board">${questBoardRows || "<p>No available contracts.</p>"}</div>
          <span data-quest-status role="status"></span>
        </details>
        <details class="guild-shop-group"${guildState.dispatches.length ? " open" : ""}>
          <summary>Active dispatches · ${guildState.dispatches.length}/${rank.dispatchSlots}</summary>
          <ul class="guild-dispatches">${dispatches || "<li>No active dispatches.</li>"}</ul>
        </details>
        <details class="guild-shop-group">
          <summary>Recent returns · ${guildState.dispatchLog.length}</summary>
          <ul class="guild-dispatches">${guildState.dispatchLog.slice(0, 3).map((entry) => `<li>${escapeHtml(entry)}</li>`).join("") || "<li>No recent returns.</li>"}</ul>
        </details>
        <details class="guild-shop-group">
          <summary>Start a dispatch · ${idleUnits.length} idle members</summary>
          ${idleUnits.length ? dispatchControls : "<p>All idle members are deployed or away.</p>"}
        </details>
      </div>`;
    const hallSectionContent = guildHallSection === "roster"
      ? `<div class="guild-roster-workspace">
          <div class="guild-roster-inspector" role="region" aria-label="Selected guild member">${selectedProfile}</div>
          <div class="guild-roster-column">
            <div class="guild-roster-toolbar">
              <p class="eyebrow">ROSTER &amp; SQUAD · ${guildState.campSupportIds.length}/${FIELD_CAMP_SUPPORT_SLOTS} CAMP SUPPORT</p>
              ${guildState.roster.length > 6 ? `<input class="guild-roster-search" type="search" data-guild-roster-search-input aria-label="Search guild roster" placeholder="Search roster…" value="${escapeHtml(guildRosterSearch)}">` : ""}
            </div>
            <div class="guild-roster-list">
              ${rosterRows}
              <p class="guild-roster-empty" data-guild-roster-empty hidden>No guild members match that search.</p>
            </div>
          </div>
        </div>`
      : guildHallSection === "inventory"
        ? `<div class="guild-workspace">
            <aside class="guild-overview">
              <p class="eyebrow">AT A GLANCE</p>
              <h3>Guild storage</h3>
              <dl><div><dt>Supplies</dt><dd>${storedConsumableCount}</dd></div><div><dt>Materials</dt><dd>${storedMaterialCount}</dd></div><div><dt>Other items</dt><dd>${otherInventoryCount + curioCount}</dd></div></dl>
              <p>Pack consumables before leaving the city. Only carried supplies can be used in battle.</p>
            </aside>
            <div class="guild-tab-scroll">${inventoryMarkup}</div>
          </div>`
        : guildHallSection === "crafting"
          ? `<div class="guild-workspace">
              <aside class="guild-overview">
                <p class="eyebrow">AT A GLANCE</p>
                <h3>Workshop</h3>
                <dl><div><dt>Recipes</dt><dd>${CONSUMABLE_RECIPES.length + 1 + EQUIPMENT_RECIPES.length}</dd></div><div><dt>Gold</dt><dd>${guildState.gold}</dd></div></dl>
                <p>Expand a recipe to review its materials. Specialist crafters must be in the roster and not on dispatch.</p>
              </aside>
              <div class="guild-tab-scroll">${craftingMarkup}</div>
            </div>`
          : `<div class="guild-workspace">
              <aside class="guild-overview">
                <p class="eyebrow">AT A GLANCE</p>
                <h3>Dispatch board</h3>
                <dl><div><dt>Active</dt><dd>${guildState.dispatches.length}/${rank.dispatchSlots}</dd></div><div><dt>Idle members</dt><dd>${idleUnits.length}</dd></div><div><dt>Contracts</dt><dd>${guildState.questBoard.length}</dd></div></dl>
                <p>Dispatches resolve as you complete battles. Select idle members and an assignment to send your crew.</p>
              </aside>
              <div class="guild-tab-scroll">${dispatchMarkup}</div>
            </div>`;
    const isHall = guildViewMode === "hall";
    const screenTitle = isHall
      ? "Guild Hall"
      : "Adventure Guild Shop";
    guildContent.innerHTML = `
      <p class="eyebrow">${escapeHtml(GUILD_REGIONS[currentGuildRegion].name.toUpperCase())} · ${isHall ? "GUILD HALL" : "CITY SERVICES"}</p>
      <h2 id="guild-title">${screenTitle}${isHall ? ` · ${escapeHtml(guildState.guildName)}` : ""}</h2>
      <div class="guild-summary">
        <span><b>${guildState.gold}</b> gold</span><span><b>${guildState.reputation}</b> reputation</span>
        <span>Rank <b>${rank.rank}</b> · Squad ${guildState.squadIds.length}/${rank.squadSize}</span>
        <span>Morale <b>${guildState.morale}</b> · ${guildState.morale >= 75 ? "Inspired" : guildState.morale <= 24 ? "Weary" : "Steady"}</span>
      </div>
      ${isHall
        ? `<nav class="guild-tabs" aria-label="Guild Hall sections">
            <button type="button" data-guild-section="roster" aria-pressed="${guildHallSection === "roster"}">Roster</button>
            <button type="button" data-guild-section="inventory" aria-pressed="${guildHallSection === "inventory"}">Guild storage</button>
            <button type="button" data-guild-section="crafting" aria-pressed="${guildHallSection === "crafting"}">Workshop</button>
            <button type="button" data-guild-section="dispatch" aria-pressed="${guildHallSection === "dispatch"}">Dispatches</button>
          </nav>
          <section class="guild-section guild-page">${hallSectionContent}</section>`
        : `<section class="guild-section guild-page guild-side">${shopMarkup}</section>`}
      `;
    guildContent.querySelectorAll<HTMLDetailsElement>(".guild-card-equipment").forEach((details) => {
      details.open = expandedEquipmentIds.has(details.dataset.unitId ?? "");
    });
    applyGuildRosterFilter();
    requestAnimationFrame(revealSelectedGuildRosterOption);
  }

  function revealSelectedGuildRosterOption(): void {
    if (
      guildPageView.hidden ||
      guildHallSection !== "roster" ||
      !window.matchMedia("(max-width: 760px)").matches
    ) return;
    const rosterList = guildContent.querySelector<HTMLElement>(".guild-roster-list");
    const selectedOption = guildContent.querySelector<HTMLButtonElement>(
      "[data-guild-select-unit][aria-pressed=\"true\"]",
    );
    if (!rosterList || !selectedOption) return;
    const selectedRect = selectedOption.getBoundingClientRect();
    const rosterRect = rosterList.getBoundingClientRect();
    const inset = Math.min(32, Math.max(0, rosterList.clientWidth - selectedRect.width));
    rosterList.scrollLeft += selectedRect.left - rosterRect.left - inset;
  }

  function applyGuildRosterFilter(): void {
    const query = guildRosterSearch.trim().toLowerCase();
    let visibleCount = 0;
    guildContent.querySelectorAll<HTMLElement>("[data-guild-roster-item]").forEach((card) => {
      const matches = card.dataset.guildRosterSearch?.includes(query) ?? false;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    const emptyState = guildContent.querySelector<HTMLElement>("[data-guild-roster-empty]");
    if (emptyState) emptyState.hidden = visibleCount > 0;
  }

  function updateChapterHeading(): void {
    document.title = `Wardfire — ${activeMap.title} Prototype`;
    chapterSelect.value = activeMap.id;
    const campaignNode = FULL_CAMPAIGN_NODES.find((node) => node.id === activeMap.id);
    chapterNumber.textContent = activeMap.id === "m3-mechanics-lab"
      ? "MECHANICS LAB · TEST ONLY"
      : SIDE_MISSION_NODES.some((side) => side.id === activeMap.id)
        ? "SIDE MISSION"
        : campaignNode
          ? `CHAPTER ${String(campaignNode.chapterNumber).padStart(2, "0")}`
          : `CHAPTER ${String(activeMap.level).padStart(2, "0")}`;
    chapterTitle.textContent = activeMap.title;
    regionLabel.textContent = activeMap.id === "m3-mechanics-lab"
      ? "M3 TEST SCENARIO"
      : GUILD_REGIONS[activeMap.region ?? "whispering-forest"].name.toUpperCase();
    objectiveTitle.textContent = activeMap.objective;
    mapSizeLabel.textContent = `${activeMap.width} × ${activeMap.height}`;
    const notes: string[] = [];
    if (activeMap.objectivePosition) {
      notes.push(`Goal tile ${activeMap.objectivePosition.x}, ${activeMap.objectivePosition.y}`);
    }
    if (activeMap.surviveTurns) {
      notes.push(`${activeMap.surviveTurns} turns`);
    }
    if (activeMap.turnLimit) {
      notes.push(`${activeMap.turnLimit}-turn limit`);
    }
    if (state.fog) {
      notes.push(`Limited vision · radius ${state.weather === "night" ? 3 : 5}`);
    }
    if (activeMap.ambushStart) {
      notes.push("Ambush · Enemy Phase begins first");
    }
    if (activeMap.waves?.length) {
      notes.push(`Reinforcements on turns ${activeMap.waves.map((wave) => wave.turn).join(", ")}`);
    }
    if (state.objectiveType === "rout") {
      const remaining = state.enemies.filter((enemy) => enemy.hp > 0 && !enemy.defeated).length;
      notes.push(`${remaining} left`);
    }
    if (state.reconRegion) {
      notes.push(`Recon active · fog lifted and enemy composition revealed`);
    }
    if (activeMap.id === "m3-mechanics-lab") {
      notes.push("Rank S test skills are temporary and not campaign unlocks");
    }
    objectiveNote.textContent = notes.join(" · ");
  }

  function openInfoDialog(
    title: string,
    summary: string,
    facts: { label: string; value: string }[],
  ): void {
    infoContent.innerHTML = `
      <p class="eyebrow">FIELD NOTES</p>
      <h2 id="info-dialog-title">${escapeHtml(title)}</h2>
      <p class="info-dialog__summary">${escapeHtml(summary)}</p>
      <dl>${facts.map(({ label, value }) => `
        <div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>
      `).join("")}</dl>
      <p class="info-dialog__note">Full character and terrain reference pages are planned for a later milestone.</p>
    `;
    if (!infoDialog.open) {
      infoDialog.showModal();
    }
  }

  function showPlayerInfo(player: SlicePlayer): void {
    const skillEntries = getPlayerSkills(state, player.id);
    const guildUnit = guildState.roster.find((unit) => unit.id === player.id);
    const equipmentNames = guildUnit?.equipment.map((id) =>
      EQUIPMENT.find((item) => item.id === id)?.name ?? id,
    ) ?? [];
    const passiveDescriptions = player.equipmentPassiveIds?.flatMap((passiveId) => {
      const item = EQUIPMENT.find((equipment) => equipment.passiveId === passiveId);
      return item?.passiveId
        ? [`${item.name}: ${EQUIPMENT_PASSIVE_DESCRIPTIONS[item.passiveId]}`]
        : [];
    }) ?? [];
    const stats = [
      ["Physical Attack", player.attack, "Base physical power before situational modifiers."],
      ["Magic", player.magic, "Magic-scaling abilities use this value before modifiers."],
      ["Faith Power", player.faithPower, "Faith-scaling abilities use this value before modifiers."],
      ["Defense", player.defense, "Reduces incoming physical damage."],
      ["Magic Resistance", Math.round(player.magicRes), "Reduces incoming magic damage and contributes to status resistance."],
      ["Accuracy", Math.round(player.accuracy), "Base hit chance before target evasion and situational modifiers."],
      ["Evasion", Math.round(player.evasion), "Reduces the hit chance of incoming attacks."],
      ["Critical Rate", `${Math.round(player.critRate)}%`, "Base chance to deal critical damage."],
      ["Speed", Math.round(getEffectiveSpeed(player)), "A five-point speed advantage can enable a follow-up attack if enough Stamina remains."],
      ["Movement", player.movement, "Maximum movement points available at the start of the unit's turn."],
    ] as const;
    const skillRows = skillEntries.length
      ? skillEntries.map(({ id, skill, available, reason }) => `
          <article class="sheet-skill">
            <strong>${escapeHtml(skill.name)}</strong>
            <span>${escapeHtml(skill.element ?? "Physical")} · ${skill.chargeTurns ? `Charge ${skill.chargeTurns}T` : "Instant"} · ${player.cooldowns[id] ? `CD: ${player.cooldowns[id]}T` : available ? "Ready" : escapeHtml(reason ?? "Unavailable")}</span>
            <small>${skill.cost.stm ? `${skill.cost.stm} STM` : ""}${skill.cost.stm && skill.cost.mp ? " · " : ""}${skill.cost.mp ? `${skill.cost.mp} MP` : ""} · Range ${skill.range.min}–${skill.range.max} · ${escapeHtml(skill.shape ?? "Single target")}${skill.cooldown ? ` · ${skill.cooldown}T cooldown` : ""}${skill.usesPerBattle ? ` · ${player.skillUses[id] ?? 0}/${skill.usesPerBattle} uses` : ""}</small>
          </article>
        `).join("")
      : "<p>No active skills are equipped.</p>";
    const statusRows = player.statuses.length
      ? player.statuses.map((status) => `<li>${escapeHtml(status.type)} · ${status.turns} turn(s)${status.stacks > 1 ? ` · ${status.stacks} stacks` : ""}</li>`).join("")
      : "<li>No active statuses.</li>";
    const immunityRows = Object.entries(player.statusImmunity)
      .filter((entry): entry is [string, number] => typeof entry[1] === "number" && entry[1] > 0)
      .map(([status, turns]) => `<li>${escapeHtml(status)} · ${turns} turn(s)</li>`)
      .join("") || "<li>No active status immunities.</li>";
    const modifierRows = player.modifiers.length
      ? player.modifiers.map((modifier) => `<li>${escapeHtml(modifier.id)} · ${modifier.turns} turn(s)</li>`).join("")
      : "<li>No temporary combat modifiers.</li>";
    const inventory = getBattleInventory(state);
    const terrainCode = activeMap.grid[player.position.y]?.[player.position.x];
    const terrainSummary = terrainCode && isTerrainCode(terrainCode)
      ? `${TERRAIN_NAMES[terrainCode]} · move ${getTerrainMovementCost(terrainCode) ?? "impassable"} · DEF ${getCombatTerrainBonuses(terrainCode).defenseBonus}% · AVO ${getCombatTerrainBonuses(terrainCode).evasionBonus}%${getTerrainAccuracyPenalty(terrainCode) ? ` · ranged accuracy -${getTerrainAccuracyPenalty(terrainCode)}%` : ""}${getTerrainHealPercent(terrainCode) ? ` · heal ${getTerrainHealPercent(terrainCode)}%/turn` : ""}`
      : "Unavailable";
    infoContent.innerHTML = `
      <p class="eyebrow">UNIT INSPECTION · ${escapeHtml(player.race.toUpperCase())}</p>
      <h2 id="info-dialog-title">${escapeHtml(player.name)}</h2>
      <p class="info-dialog__summary">Level ${player.level} ${escapeHtml(player.className)}${guildUnit ? ` · ${escapeHtml(guildUnit.subclass)}` : ""} · ${player.experience} XP · ${escapeHtml(player.facing)} facing</p>
      <div class="unit-sheet-vitals">
        <span title="Current and maximum hit points.">HP <b>${player.hp}/${player.maxHp}</b></span>
        <span title="Current and maximum Stamina. Basic attacks cost 5 Stamina per hit.">STM <b>${player.stm}/${player.maxStm}</b></span>
        <span title="Current and maximum Mana.">MP <b>${player.mp}/${player.maxMp}</b></span>
        <span title="Resource regeneration at the start of the unit's turn.">Regen <b>+${player.stmRegen} STM / +${player.mpRegen} MP</b></span>
      </div>
      <nav class="unit-sheet-tabs" role="tablist" aria-label="Unit details">
        <button type="button" role="tab" data-sheet-tab="core" aria-selected="true">Stats</button>
        <button type="button" role="tab" data-sheet-tab="mastery" aria-selected="false">Mastery</button>
        <button type="button" role="tab" data-sheet-tab="inventory" aria-selected="false">Inventory</button>
        <button type="button" role="tab" data-sheet-tab="status" aria-selected="false">Status</button>
      </nav>
      <section class="unit-sheet-panel" data-sheet-panel="core" role="tabpanel">
        <dl>${stats.map(([label, value, explanation]) => `
          <div title="${escapeHtml(explanation)}"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(String(value))}</dd></div>
        `).join("")}</dl>
        <p class="info-dialog__summary">Equipment: ${equipmentNames.length ? equipmentNames.map(escapeHtml).join(", ") : "None"}</p>
      </section>
      <section class="unit-sheet-panel" data-sheet-panel="mastery" role="tabpanel" hidden>
        <p class="info-dialog__summary">${guildUnit ? `${guildUnit.masteryPoints} training point${guildUnit.masteryPoints === 1 ? "" : "s"} earned through Guild dispatches.` : "This unit is not in the Guild roster."}</p>
        <div class="sheet-skill-list">${skillRows}</div>
        <h3>Equipment passives</h3>
        <ul>${passiveDescriptions.length
          ? passiveDescriptions.map((passive) => `<li>${escapeHtml(passive)}</li>`).join("")
          : "<li>No active equipment passives.</li>"}</ul>
        <p class="info-dialog__note">Individual weapon mastery ranks are not tracked yet; this sheet shows earned training points and equipped skill readiness.</p>
      </section>
      <section class="unit-sheet-panel" data-sheet-panel="inventory" role="tabpanel" hidden>
        <h3>Equipped gear</h3>
        <ul>${equipmentNames.length
          ? equipmentNames.map((name) => `<li>${escapeHtml(name)}</li>`).join("")
          : "<li>No equipment assigned.</li>"}</ul>
        <h3>Shared battle inventory</h3>
        <ul>${inventory.length
          ? inventory.map((item) => `<li>${escapeHtml(item.name)} ×${item.count}</li>`).join("")
          : "<li>No consumables remain.</li>"}</ul>
        <p class="info-dialog__note">Consumables are shared by the party, not assigned to individual unit slots.</p>
      </section>
      <section class="unit-sheet-panel" data-sheet-panel="status" role="tabpanel" hidden>
        <h3>Active statuses</h3><ul>${statusRows}</ul>
        <h3>Temporary modifiers</h3><ul>${modifierRows}</ul>
        <h3>Status immunities</h3><ul>${immunityRows}</ul>
        <p>Current terrain: ${escapeHtml(terrainSummary)}</p>
        <p>Barrier: ${player.barrier} · Spirit Pact: ${player.spiritPact ? `${escapeHtml(player.spiritPact.spirit)} · ${player.spiritPact.turns} turns` : "None"} · Charge: ${player.pendingCharge ? `${escapeHtml(player.pendingCharge.abilityId)} · resolves turn ${player.pendingCharge.dueTurn}` : "None"}</p>
      </section>
    `;
    if (!infoDialog.open) infoDialog.showModal();
    infoContent.querySelector<HTMLButtonElement>('[data-sheet-tab="core"]')?.focus();
  }

  function showEnemyInfo(enemy: SliceEnemy): void {
    openInfoDialog(
      enemy.name,
      `Level ${state.level} ${enemy.rank} ${enemy.role.toLowerCase()} · ${enemy.ai} behavior.`,
      [
        { label: "HP", value: `${enemy.hp}/${enemy.maxHp}` },
        { label: "ATK / DEF", value: `${enemy.offense} / ${enemy.defense}` },
        { label: "Movement / range", value: `${enemy.movement} / ${enemy.range.min}–${enemy.range.max}` },
        { label: "Abilities", value: enemy.abilities.join(", ") },
        { label: "Weaknesses", value: enemy.weaknesses?.join(", ") || "None" },
        { label: "Statuses", value: enemy.statuses.map((status) => status.type).join(", ") || "None" },
      ],
    );
  }

  function showTerrainInfo(position: GridPosition): void {
    const code = activeMap.grid[position.y]?.[position.x];
    if (!code || !isTerrainCode(code)) {
      throw new Error(`No terrain data exists at ${position.x},${position.y}.`);
    }
    const bonuses = getCombatTerrainBonuses(code);
    const movementCost = getTerrainMovementCost(code);
    openInfoDialog(
      TERRAIN_NAMES[code],
      `Terrain at map coordinate ${position.x}, ${position.y}.`,
      [
        { label: "Movement cost", value: movementCost === null ? "Impassable" : String(movementCost) },
        { label: "Defense bonus", value: `${bonuses.defenseBonus}%` },
        { label: "Evasion bonus", value: `${bonuses.evasionBonus}%` },
      ],
    );
  }

  function inspectTileAtPosition(position: GridPosition): void {
    if (resolvingPhase || interactionLocked) {
      return;
    }
    const player = state.players.find(
      (unit) => !unit.defeated && samePosition(unit.position, position),
    );
    if (player) {
      showPlayerInfo(player);
      return;
    }
    const enemy = getVisibleEnemies(state).find(
      (unit) => samePosition(unit.position, position),
    );
    if (enemy) {
      showEnemyInfo(enemy);
      return;
    }
    showTerrainInfo(position);
  }

  function handleTileContextMenu(position: GridPosition): void {
    if (resolvingPhase || interactionLocked) {
      return;
    }
    const player = state.players.find(
      (unit) => !unit.defeated && samePosition(unit.position, position),
    );
    if (player) {
      showPlayerInfo(player);
      return;
    }
    const enemy = getVisibleEnemies(state).find(
      (unit) => !unit.defeated && samePosition(unit.position, position),
    );
    if (enemy) {
      showEnemyInfo(enemy);
      return;
    }
    showTerrainInfo(position);
  }

  function handleTileHover(position: GridPosition | null): void {
    hoveredPosition = position;
    const selectedPlayer = state.players.find((unit) => unit.id === selectedUnitId);
    const movementPreview = position && selectedPlayer && mode === "move"
      ? getReachablePlayerTiles(state, activeMap, selectedPlayer.id).find((tile) =>
          samePosition(tile.position, position),
        )
      : undefined;
    view.setMovementPreview(movementPreview?.path ?? [], movementPreview?.cost ?? null);
    const inspectPosition = position ?? selectedPlayer?.position ?? null;
    if (!inspectPosition) {
      mapInspector.hidden = true;
      updateHoverForecast(null);
      return;
    }
    const player = state.players.find((unit) =>
      (unit.hp > 0 || unit.fallCountdown !== null) &&
      samePosition(unit.position, inspectPosition),
    );
    const enemy = getVisibleEnemies(state).find((unit) =>
      unit.hp > 0 && !unit.defeated && samePosition(unit.position, inspectPosition),
    );
    const terrain = activeMap.grid[inspectPosition.y]?.[inspectPosition.x];
    if (!terrain || !isTerrainCode(terrain)) {
      mapInspector.hidden = true;
      updateHoverForecast(null);
      return;
    }

    const combatant = player ?? enemy;
    const bonuses = getCombatTerrainBonuses(terrain);
    const movementCost = getTerrainMovementCost(terrain);
    const tileInfo = `
      <div class="inspector-tile">
        <p class="eyebrow">TILE ${inspectPosition.x}, ${inspectPosition.y} · ${escapeHtml(TERRAIN_NAMES[terrain])}</p>
        <p class="hud-terrain">
          Move ${movementCost === null ? "—" : movementCost} ·
          <span title="Terrain defense modifier">DEF ${bonuses.defenseBonus >= 0 ? "+" : ""}${bonuses.defenseBonus}%</span> ·
          <span title="Terrain evasion modifier">AVO ${bonuses.evasionBonus >= 0 ? "+" : ""}${bonuses.evasionBonus}%</span>
          ${getTerrainAccuracyPenalty(terrain) ? ` · <span title="Long-range accuracy modifier">ACC -${getTerrainAccuracyPenalty(terrain)}%</span>` : ""}
          ${getTerrainHealPercent(terrain) ? ` · <span title="Healing at unit turn start">HEAL ${getTerrainHealPercent(terrain)}%</span>` : ""}
        </p>
        ${activeMap.objectivePosition && samePosition(activeMap.objectivePosition, inspectPosition) ? `<p class="hud-rank">Objective tile</p>` : ""}
        ${getPendingChargeTiles(state, activeMap).some((tile) => samePosition(tile, inspectPosition)) ? `<p class="hud-rank">⚠ Resolves next turn</p>` : ""}
      </div>`;
    let unitInfo = "";
    if (combatant) {
      const statuses = combatant.statuses.slice(0, 5).map((status) =>
        `${status.type} ${status.turns}T`,
      );
      if (player && player.fallCountdown !== null) {
        unitInfo = `
          <div class="inspector-unit">
          <p class="eyebrow">FALLEN ALLY</p>
          <h3>${escapeHtml(player.name)}</h3>
          <strong class="hud-countdown">Death countdown · ${player.fallCountdown}</strong>
          <p class="hud-status">Revive needed</p>
          </div>`;
      } else {
        const faction = player
          ? player.turnEnded ? "Ally · Exhausted" : "Player"
          : `${enemy?.rank === "boss" ? "Boss · " : enemy?.rank === "elite" ? "Elite · " : ""}Enemy`;
        const range = player?.basicAttack?.range ?? enemy?.range;
        const adjacentAllies = player
          ? state.players.filter((ally) =>
              ally.id !== player.id &&
              ally.hp > 0 &&
              !ally.defeated &&
              Math.abs(ally.position.x - player.position.x) +
                Math.abs(ally.position.y - player.position.y) === 1,
            ).length
          : 0;
        const support = player
          ? adjacentAllies >= 2 ? "+5% AVO / +3% DMG · 2 adjacent allies"
            : adjacentAllies === 1 ? "+3% AVO · 1 adjacent ally"
              : "No adjacent allies"
          : null;
        const threatened = getEnemyThreatTiles(state, activeMap).some((tile) =>
          samePosition(tile, inspectPosition),
        );
        unitInfo = `
          <div class="inspector-unit">
          <p class="eyebrow">${escapeHtml(faction)} · LV ${player?.level ?? state.level}</p>
          <h3>${escapeHtml(combatant.name)}</h3>
          <p class="hud-class">${escapeHtml(player?.className ?? enemy?.role ?? "")} · Range ${range ? `${range.min}-${range.max}` : "—"}</p>
          <div class="inspector-stats">
            <div><span>HP</span><strong>${combatant.hp}/${combatant.maxHp}</strong></div>
            ${player ? `<div title="Stamina"><span>STM</span><strong>${player.stm}/${player.maxStm}</strong></div>
            <div title="Mana"><span>MP</span><strong>${player.mp}/${player.maxMp}</strong></div>` : ""}
          </div>
          ${support ? `<p class="hud-support" title="Adjacent allies grant the displayed combat support bonus.">${escapeHtml(support)}</p>` : ""}
          <p class="hud-status">${threatened ? "Threatened · " : "Safe · "}${statuses.length ? escapeHtml(statuses.join(" · ")) : "No active statuses"}${combatant.barrier ? ` · Barrier ${combatant.barrier}` : ""}${combatant.pendingCharge ? ` · Charging ${escapeHtml(combatant.pendingCharge.abilityId)}` : ""}</p>
          ${enemy?.rank === "boss" || enemy?.rank === "mini-boss" ? `<p class="hud-rank" title="Mini-bosses and bosses take half flank and rear damage bonuses; flank accuracy and rear critical bonuses do not apply.">◆ ${escapeHtml(enemy.rank.toUpperCase())} · boss angle rules</p>` : ""}
          </div>`;
      }
    }

    mapInspector.hidden = false;
    mapInspector.dataset.hasCombatant = String(!!combatant);
    mapInspector.innerHTML = tileInfo + unitInfo;
    updateHoverForecast(enemy ?? null);
  }

  function updateHoverForecast(hoveredEnemy: SliceEnemy | null): void {
    const unit = state.players.find((candidate) => candidate.id === selectedUnitId);
    const selectedEnemy = state.enemies.find((candidate) => candidate.id === selectedTargetId);
    const forecastTarget = hoveredEnemy ?? selectedEnemy;
    const forecastMode = mode === "attack" || mode === "skill";
    if (!forecastMode) {
      return;
    }
    forecastPanel.innerHTML = renderForecast(
      unit,
      forecastTarget,
      !hoveredEnemy || hoveredEnemy.id === selectedTargetId,
    );
    forecastPanel.hidden = false;
  }

  function samePosition(first: GridPosition, second: GridPosition): boolean {
    return first.x === second.x && first.y === second.y;
  }

  function isPlayerReady(unit: SlicePlayer): boolean {
    return (
      state.phase === "player" &&
      unit.hp > 0 &&
      !unit.defeated &&
      unit.fallCountdown === null &&
      !unit.turnEnded &&
      !interactionLocked &&
      !resolvingPhase
    );
  }

  function delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  }

  function showPhaseNotice(text: string, phase: "player" | "enemy"): Promise<void> {
    const version = ++phaseNoticeVersion;
    phaseBanner.hidden = false;
    phaseBanner.className = `phase-banner phase-banner--${phase}`;
    phaseCopy.textContent = text;
    window.requestAnimationFrame(() => {
      if (version === phaseNoticeVersion) {
        phaseBanner.classList.add("phase-banner--visible");
      }
    });

    return new Promise((resolve) => {
      window.setTimeout(() => {
        if (version !== phaseNoticeVersion) {
          resolve();
          return;
        }
        phaseBanner.classList.remove("phase-banner--visible");
        window.setTimeout(() => {
          if (version === phaseNoticeVersion) {
            phaseBanner.hidden = true;
          }
          resolve();
        }, PHASE_NOTICE_FADE_MS);
      }, PHASE_NOTICE_DURATION_MS);
    });
  }

  function canAutoEndPlayerPhase(): boolean {
    const activePlayers = state.players.filter(
      (player) => player.hp > 0 && !player.defeated && player.fallCountdown === null,
    );
    return (
      state.phase === "player" &&
      activePlayers.length > 0 &&
      activePlayers.every((player) => player.turnEnded)
    );
  }

  function selectedPlayer(): SlicePlayer | undefined {
    return state.players.find((player) => player.id === selectedUnitId);
  }

  function getSelectedTarget(): SlicePlayer | SliceEnemy | undefined {
    return state.players.find((player) => player.id === selectedTargetId) ??
      state.enemies.find((enemy) => enemy.id === selectedTargetId);
  }

  function resetTargeting(): void {
    mode = "inspect";
    selectedTargetId = null;
    selectedSkillId = null;
    selectedItemId = null;
    selectedRemedyStatuses = [];
  }

  function queueSave(snapshot: SliceBattleState): void {
    const slot = activeSaveSlot;
    saveStatus.textContent = "Autosaving battle…";
    saveQueue = saveQueue
      .then(() => saveBattle(snapshot, slot))
      .then(() => {
        if (snapshot === state) {
          saveStatus.textContent = `Autosaved · ${new Date().toLocaleTimeString()}`;
        }
      })
      .catch((error: unknown) => {
        const detail = error instanceof Error ? error.message : String(error);
        saveStatus.textContent = `Autosave failed: ${detail}`;
        message = `Battle state changed, but autosaving failed: ${detail}`;
        console.error("Wardfire battle autosave failed.", error);
        render();
      });
  }

  async function commit(
    report: ActionReport,
    movement?: { unitId: string; path: GridPosition[] },
  ): Promise<void> {
    interactionLocked = true;
    mode = "inspect";
    message = movement ? "Moving unit…" : "Resolving action…";
    if (movement?.path.length) {
      for (const position of movement.path) {
        state = {
          ...report.state,
          players: report.state.players.map((player) =>
            player.id === movement.unitId ? { ...player, position } : player,
          ),
        };
        render();
        await delay(PLAYER_MOVE_STEP_MS);
      }
    } else {
      render();
      await delay(PLAYER_ACTION_DELAY_MS);
    }
    state = report.state;
    message = movement
      ? `${report.message} Choose Attack, Skills, Defend, Item, or Wait. Undo remains available until an action is chosen.`
      : report.message;
    resetTargeting();
    interactionLocked = false;
    render();
    queueSave(state);
    if (canAutoEndPlayerPhase()) {
      await resolveEnemyPhase();
    }
  }

  function reportError(error: unknown): void {
    message = error instanceof Error ? error.message : String(error);
    render();
  }

  function selectPlayer(unitId: string, showActions = true): void {
    const player = state.players.find((candidate) => candidate.id === unitId);
    if (!player) {
      return;
    }
    battleActionsDismissed = !showActions;
    selectedEnemyId = null;
    let revertedUnitName: string | null = null;
    const previousUnit = selectedPlayer();
    if (
      previousUnit &&
      previousUnit.id !== unitId &&
      mode === "inspect" &&
      previousUnit.movementUndo &&
      !previousUnit.hasActed &&
      !previousUnit.turnEnded
    ) {
      try {
        state = undoPlayerMovement(state, previousUnit.id);
        revertedUnitName = previousUnit.name;
        queueSave(state);
      } catch (error: unknown) {
        reportError(error);
        return;
      }
    }
    selectedUnitId = unitId;
    selectedTargetId = null;
    selectedSkillId = null;
    selectedItemId = null;
    selectedRemedyStatuses = [];
    battleActions.querySelectorAll<HTMLDetailsElement>(".action-disclosure").forEach((details) => {
      details.open = false;
    });
    if (state.phase === "player" && !player.turnStarted && player.hp > 0 && !player.defeated) {
      try {
        const report = activatePlayerUnit(state, activeMap, unitId);
        state = report.state;
        mode = getReachablePlayerTiles(state, activeMap, unitId).length
          ? "move"
          : "inspect";
        message = mode === "move"
          ? `${revertedUnitName ? `${revertedUnitName}'s uncommitted move was undone. ` : ""}${player.name} selected. Blue tiles show legal movement; red tiles show basic-attack range from current and reachable positions.`
          : `${revertedUnitName ? `${revertedUnitName}'s uncommitted move was undone. ` : ""}${player.name} selected. Red enemies are in attack range.`;
        render();
        queueSave(state);
        if (canAutoEndPlayerPhase()) {
          void resolveEnemyPhase();
        }
        return;
      } catch (error: unknown) {
        reportError(error);
        return;
      }
    }
    mode = state.phase === "player" &&
      isPlayerReady(player) &&
      getReachablePlayerTiles(state, activeMap, unitId).length > 0
      ? "move"
      : "inspect";
    message = player.fallCountdown !== null
      ? `${player.name} is fallen. Revive them before their countdown expires.`
      : player.turnEnded
        ? `${player.name} has finished this turn.`
        : mode === "move"
          ? `${revertedUnitName ? `${revertedUnitName}'s uncommitted move was undone. ` : ""}${player.name} selected. Blue tiles show legal movement; red tiles show basic-attack range from current and reachable positions.`
          : `${revertedUnitName ? `${revertedUnitName}'s uncommitted move was undone. ` : ""}${player.name} selected. Red enemies are in attack range.`;
    render();
  }

  function selectEnemyForPreview(enemyId: string): void {
    const enemy = getVisibleEnemies(state).find(
      (candidate) => candidate.id === enemyId && candidate.hp > 0 && !candidate.defeated,
    );
    if (!enemy) {
      return;
    }
    if (selectedEnemyId === enemyId) {
      selectedEnemyId = null;
      message = `${enemy.name}'s range preview is closed. Select a party member to act.`;
      render();
      return;
    }
    selectedEnemyId = enemyId;
    selectedUnitId = null;
    selectedTargetId = null;
    selectedSkillId = null;
    selectedItemId = null;
    selectedRemedyStatuses = [];
    enemyThreatVisible = false;
    resetTargeting();
    battleActions.querySelectorAll<HTMLDetailsElement>(".action-disclosure").forEach((details) => {
      details.open = false;
    });
    message = enemy.hasMoved
      ? `${enemy.name} has already moved. Red tiles show its attack range.`
      : `${enemy.name} selected. Blue tiles show reachable movement; red tiles show attack range.`;
    render();
  }

  function currentTargets(): TargetOption[] {
    const unit = selectedPlayer();
    if (!unit || !selectedSkillId) {
      return [];
    }
    return getPlayerSkillTargets(state, unit.id, selectedSkillId);
  }

  function movementTiles(): GridPosition[] {
    const unit = selectedPlayer();
    if (!unit || mode !== "move") {
      return [];
    }
    return getReachablePlayerTiles(state, activeMap, unit.id).map((tile) => tile.position);
  }

  function targetingTiles(): GridPosition[] {
    const unit = selectedPlayer();
    if (!unit) {
      return [];
    }
    if (mode === "attack" || mode === "inspect") {
      return getPlayerAttackTargets(state, unit.id).map((target) => target.position);
    }
    if (mode === "skill" && selectedSkillId) {
      const options = currentTargets();
      return options.map((option) => {
        const target = state.players.find((player) => player.id === option.id) ??
          state.enemies.find((enemy) => enemy.id === option.id);
        return target?.position;
      }).filter((position): position is GridPosition => position !== undefined);
    }
    if (mode === "item" && selectedItemId) {
      return getPlayerItemTargets(state, unit.id, selectedItemId)
        .map((option) => state.players.find((player) => player.id === option.id)?.position)
        .filter((position): position is GridPosition => position !== undefined);
    }
    return [];
  }

  function render(): void {
    syncCompendiumDiscoveries();
    updateChapterHeading();
    const unit = selectedPlayer();
    const canAct = !!unit && isPlayerReady(unit) && !resolvingPhase && !retreated;
    const unavailableReason = !unit
      ? "Select an ally first."
      : state.phase !== "player"
        ? "Actions are available during the player phase."
        : resolvingPhase || interactionLocked
          ? "Wait for the current action to finish."
          : retreated
            ? "The battle has ended."
            : !isPlayerReady(unit)
              ? "This unit cannot act right now."
              : "";
    const target = getSelectedTarget();
    const visibleEnemies = getVisibleEnemies(state);

    const activePlayers = state.players.filter(
      (player) => player.hp > 0 && !player.defeated && player.fallCountdown === null,
    );
    const completedPlayers = activePlayers.filter((player) => player.turnEnded).length;
    const unactedPlayers = activePlayers.filter((player) => !player.turnEnded).length;
    const unactedDescription = unactedPlayers === 1
      ? "1 unit has not acted"
      : `${unactedPlayers} units have not acted`;
    turnLabel.textContent = state.phase === "player"
      ? `TURN ${state.turn} · PLAYER · ${completedPlayers}/${activePlayers.length}`
      : state.phase === "enemy"
        ? state.ambushFirstPhasePending
          ? "AMBUSH · ENEMY PHASE"
          : `TURN ${state.turn} · ENEMY PHASE`
      : `BATTLE · ${state.phase.toUpperCase()}`;
    turnLabel.className = `turn-label turn-label--${state.phase}`;
    weatherLabel.textContent = `WEATHER · ${state.weather.toUpperCase()}`;
    weatherLabel.dataset.weather = state.weather;
    weatherLabel.title = state.weather === "rain"
      ? "Rain: units begin Wet for 3 turns."
      : state.weather === "sandstorm"
        ? "Sandstorm: all attacks have 10% lower accuracy."
        : state.weather === "night"
          ? "Night: vision radius is 3 tiles and attacks from 2 or more tiles have 10% lower accuracy."
          : "Clear weather: no battlefield modifier.";
    weatherLabel.setAttribute("aria-label", weatherLabel.title);
    phaseButton.disabled =
      state.phase !== "player" || resolvingPhase || interactionLocked || retreated;
    phaseButton.textContent = resolvingPhase
      ? "Enemy Phase…"
      : unactedPlayers > 0
        ? `End Phase Early (${unactedPlayers})`
        : "End Phase";
    phaseButton.title = unactedPlayers > 0
      ? `${unactedPlayers} unit${unactedPlayers === 1 ? " has" : "s have"} not acted.`
      : "All available units have acted. Start the Enemy Phase.";
    phaseButton.setAttribute("aria-busy", String(resolvingPhase));
    phaseButton.setAttribute(
      "aria-label",
      unactedPlayers > 0
        ? `End Phase Early. ${unactedDescription}.`
        : "End Phase",
    );
    contextHint.textContent = mode === "move"
      ? "Move: choose a blue tile · F fit · C center · Esc deselect"
      : mode === "attack"
        ? "Attack: hover a red target for forecast · Enter confirms · Esc cancels"
        : mode === "skill"
          ? "Skill: choose a highlighted target · Enter confirms · Esc cancels"
          : mode === "item"
            ? "Item: choose a valid ally or target · Enter confirms · Esc cancels"
            : selectedEnemyId
              ? "Enemy selected: inspect range and threat · R or right-click for details"
              : unit
                ? "Choose a blue tile to move or use 1–6 for actions · F fit · C center"
                : "Select an ally to view moves and actions · F fit · C center";
    battleTicker.textContent = state.log[0] ?? "Battle ready.";
    battleTicker.title = state.log[0] ?? "Battle ready.";
    minimapToggle.setAttribute("aria-pressed", String(minimapOpen));
    minimapButton.hidden = !minimapOpen;
    centerCameraButton.disabled = selectedPlayer() === undefined;
    chapterSelect.disabled = resolvingPhase || interactionLocked;
    requireElement<HTMLButtonElement>('[data-action="enemy-threat"]')
      .setAttribute("aria-pressed", String(enemyThreatVisible));
    squadCount.textContent = String(state.players.length);
    unitList.innerHTML = state.players.map((player) => {
      const selected = player.id === selectedUnitId ? " unit-button--selected" : "";
      const knockedOut = player.fallCountdown !== null ? " unit-button--fallen" : "";
      const stateLabel = player.defeated
        ? "Defeated"
        : player.fallCountdown !== null
          ? `Fallen · ${player.fallCountdown}`
          : player.turnStarted && !player.turnEnded
            ? "Ready"
            : "Waiting";
      const stateClass = player.defeated
        ? "defeated"
        : player.fallCountdown !== null
          ? "fallen"
          : player.turnStarted && !player.turnEnded
            ? "ready"
            : "waiting";
      const hpPercent = Math.max(0, Math.min(100, player.hp / player.maxHp * 100));
      return `
        <li class="unit-list__item">
          <button class="unit-button${selected}${knockedOut}" type="button" data-select-unit="${escapeHtml(player.id)}" aria-label="Select ${escapeHtml(player.name)}, ${escapeHtml(stateLabel)}, HP ${player.hp} of ${player.maxHp}">
            <span class="unit-marker unit-marker--${escapeHtml(player.race)}"></span>
            <span class="unit-copy">
              <span class="squad-unit-heading">
                <strong>${escapeHtml(player.name)}</strong>
                <span class="squad-status squad-status--${stateClass}">${escapeHtml(stateLabel)}</span>
              </span>
              <span class="squad-health">
                <span class="squad-health__value"><small>HP</small><b>${player.hp}/${player.maxHp}</b></span>
                <i><span style="width:${hpPercent}%"></span></i>
              </span>
            </span>
          </button>
        </li>
      `;
    }).join("");

    if (!unit) {
      battleActions.hidden = true;
      unitDetail.innerHTML = `
        <p class="eyebrow">UNIT ORDERS</p>
        <p class="detail-prompt">Select a unit on the map or in the roster.</p>
      `;
      skillList.innerHTML = "";
      itemList.innerHTML = `<small>No unit selected.</small>`;
    } else {
      battleActions.hidden = battleActionsDismissed;
      const skills = getPlayerSkills(state, unit.id);
      const skillButtons = skills.map(({ id, skill, available, reason }) => {
        const area = skill.radius ?? skill.tauntRadius;
        const reach = area
          ? `Radius ${area}`
          : skill.range.min === skill.range.max
            ? `Range ${skill.range.max}`
            : `Range ${skill.range.min}-${skill.range.max}`;
        return `
          <button type="button" class="skill-button" data-skill="${escapeHtml(id)}" ${!canAct || !available ? "disabled" : ""} title="${escapeHtml(!canAct ? unavailableReason : reason ?? `${skill.name} · ${skill.cooldown} turn cooldown`)}">
            ${escapeHtml(skill.name)}
            <small>${skill.chargeTurns ? `Charge ${skill.chargeTurns} turn · ` : ""}${skill.cost.stm ? `${skill.cost.stm} STM` : ""}${skill.cost.stm && skill.cost.mp ? " · " : ""}${skill.cost.mp ? `${skill.cost.mp} MP` : ""}${!available && reason ? ` · ${escapeHtml(reason)}` : ""}</small>
            <small>${escapeHtml(skill.kind)} · ${escapeHtml(skill.target)} · ${reach}</small>
          </button>
        `;
      }).join("");
      const inventory = getBattleInventory(state).map(({ id, name, count }) => {
        const summary = getBattleItemSummary(id) ?? "Effect details unavailable.";
        return `
          <button type="button" class="skill-button" data-item="${escapeHtml(id)}" ${!canAct || unit.mainActionBlocked ? "disabled" : ""} title="${escapeHtml(!canAct ? unavailableReason : unit.mainActionBlocked ? "This unit cannot use a main action." : `${name} · uses 1 item · ${summary}`)}">
            ${escapeHtml(name)} ×${count}
            <small>Uses 1 item · ${escapeHtml(summary)}</small>
          </button>
        `;
      }).join("");
      const statusText = unit.statuses.length
        ? unit.statuses.map((status) => `${status.type} ${status.turns}t${status.stacks > 1 ? ` · ${status.stacks} stacks` : ""}`).join(", ")
        : "None";
      unitDetail.innerHTML = `
        <p class="eyebrow">UNIT ORDERS · ${escapeHtml(unit.name.toUpperCase())}</p>
        <div class="resource-row">
          <span>HP <b>${unit.hp}/${unit.maxHp}</b></span>
          <span>STM <b>${unit.stm}/${unit.maxStm}</b></span>
          <span>MP <b>${unit.mp}/${unit.maxMp}</b></span>
        </div>
        <p class="detail-prompt">Statuses: ${escapeHtml(statusText)}${unit.fallCountdown !== null ? ` · Death countdown ${unit.fallCountdown}` : ""}${unit.barrier ? ` · Barrier ${unit.barrier}` : ""}${unit.pendingCharge ? ` · Charging ${escapeHtml(unit.pendingCharge.abilityId)}` : ""}${unit.spiritPact ? ` · ${escapeHtml(unit.spiritPact.spirit)} pact ${unit.spiritPact.turns}t` : ""}</p>
      `;
      skillList.innerHTML = skillButtons || `<small>No skills equipped.</small>`;
      itemList.innerHTML = inventory || `<small>No items left.</small>`;
    }

    const attackButton = requireElement<HTMLButtonElement>('[data-action="begin-attack"]');
    const guardButton = requireElement<HTMLButtonElement>('[data-action="guard"]');
    const waitButton = requireElement<HTMLButtonElement>('[data-action="wait"]');
    const undoButton = requireElement<HTMLButtonElement>('[data-action="undo-movement"]');
    const cancelButton = requireElement<HTMLButtonElement>('[data-action="cancel"]');
    attackButton.disabled =
      !canAct ||
      !!unit?.hasActed ||
      !!unit?.mainActionBlocked ||
      !unit?.basicAttack ||
      (!!unit && unit.stm < 5);
    attackButton.title = attackButton.disabled
      ? unavailableReason ||
        (unit?.hasActed
          ? "This unit has already acted."
          : unit?.mainActionBlocked
            ? "This unit cannot use a main action."
            : !unit?.basicAttack
              ? "This unit has no basic attack."
              : "Not enough STM; basic attacks cost 5 STM.")
      : "Choose an enemy to attack.";
    const undoOrigin = unit?.movementUndo;
    const originOccupied = Boolean(
      undoOrigin && (
        state.players.some(
          (player) =>
            player.id !== selectedUnitId &&
            (player.hp > 0 || player.fallCountdown !== null) &&
            samePosition(player.position, undoOrigin.position),
        ) ||
        state.enemies.some(
          (enemy) =>
            enemy.hp > 0 &&
            !enemy.defeated &&
            samePosition(enemy.position, undoOrigin.position),
        )
      ),
    );
    guardButton.disabled = !canAct || unit!.hasActed || unit!.mainActionBlocked;
    waitButton.disabled = !canAct;
    guardButton.title = guardButton.disabled
      ? unavailableReason || (unit?.mainActionBlocked ? "This unit cannot use a main action." : "This unit has already acted.")
      : "End this unit's turn in a defensive stance.";
    waitButton.title = waitButton.disabled
      ? unavailableReason
      : "Ends the turn, doubles resource regeneration, and prepares a Speed-based counterattack when a nearby enemy lands a hit. Each counter costs 5 STM.";
    undoButton.disabled =
      !canAct ||
      !undoOrigin ||
      !!unit?.hasActed ||
      !!unit?.turnEnded ||
      !!originOccupied ||
      resolvingPhase ||
      interactionLocked;
    undoButton.title = originOccupied
      ? "Undo is unavailable because another unit occupies the original tile."
      : !canAct
        ? unavailableReason
        : unit?.hasActed
          ? "This unit has already acted."
          : !undoOrigin
            ? "Move this unit first."
            : "Return this unit to its position before moving.";
    cancelButton.disabled =
      (mode !== "attack" && mode !== "skill" && mode !== "item") ||
      resolvingPhase ||
      interactionLocked;
    cancelButton.title = cancelButton.disabled
      ? "No target selection is active."
      : "Cancel target selection.";

    const forecast = renderForecast(unit, target);
    forecastPanel.innerHTML = forecast;
    forecastPanel.hidden = !unit || !["attack", "skill", "item"].includes(mode);

    const items = getBattleInventory(state);
    inventoryPanel.innerHTML = `
      <p class="eyebrow">SUPPLIES · ${state.gold} GOLD</p>
      ${items.length
        ? `<ul>${items.map((item) => `<li>${escapeHtml(item.name)} <b>×${item.count}</b></li>`).join("")}</ul>`
        : "<p class=\"detail-prompt\">No consumables remain.</p>"}
      ${state.materials.length ? `<p class="detail-prompt">Materials: ${state.materials.map(escapeHtml).join(", ")}</p>` : ""}
    `;

    const battleLogActors = [
      ...state.players.map((player) => ({ name: player.name, side: "player" as const })),
      ...state.enemies.map((enemy) => ({ name: enemy.name, side: "enemy" as const })),
    ].sort((a, b) => b.name.length - a.name.length);
    battleLog.innerHTML = state.log.slice(0, 20).map((entry) => {
      const actor = battleLogActors.find(({ name }) => entry.startsWith(`${name} `));
      const side = entry.startsWith("Player Phase")
        ? "player"
        : entry.startsWith("Enemy Phase") || entry.startsWith("Ambush!")
          ? "enemy"
          : actor?.side;
      const className = side ? ` class="battle-log-entry--${side}"` : "";
      return `<li${className}>${escapeHtml(entry)}</li>`;
    }).join("");
    battleLogPanel.hidden = !battleLogOpen;
    battleLogToggle.setAttribute("aria-expanded", String(battleLogOpen));
    minimapButton.setAttribute("aria-label", `Minimap. Click to center the view around a map tile.`);

    renderOutcome();
    const enemyPreview = selectedEnemyId
      ? getEnemyRangePreview(state, activeMap, selectedEnemyId)
      : null;
    const playerPreview = unit && mode === "move"
      ? getPlayerRangePreview(state, activeMap, unit.id)
      : null;
    const previewEnemy = selectedEnemyId
      ? visibleEnemies.find((enemy) => enemy.id === selectedEnemyId)
      : undefined;
    view.setScene({
      playerUnits: state.players,
      enemies: visibleEnemies,
      selectedUnitId,
      selectedTargetId: selectedEnemyId ?? selectedTargetId,
      selectedTargetPosition: previewEnemy?.position ?? target?.position ?? null,
      movementTiles: enemyPreview?.movementTiles ?? playerPreview?.movementTiles ?? movementTiles(),
      movementPath: [],
      movementCost: null,
      attackTiles: enemyPreview?.attackTiles ?? playerPreview?.attackTiles ?? targetingTiles(),
      threatTiles: enemyThreatVisible ? getEnemyThreatTiles(state, activeMap) : [],
      fogTiles: getFogTiles(state, activeMap),
      chargeTiles: getPendingChargeTiles(state, activeMap),
      objectivePosition: state.objectivePosition,
    });
    renderMinimap();
    handleTileHover(hoveredPosition);
  }

  function renderForecast(
    unit: SlicePlayer | undefined,
    target: SlicePlayer | SliceEnemy | undefined,
    confirmable = true,
  ): string {
    if (!unit) {
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">Select a unit to view available actions.</p>`;
    }
    if (!target || mode === "inspect" || mode === "move") {
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">${mode === "move" ? `${getReachablePlayerTiles(state, activeMap, unit.id).length} reachable tiles. Choose a blue tile to move, or choose an action to stay put.` : "Choose Attack, Skills, or Item, then select a highlighted target. Defend or Wait ends this unit's turn."}</p>`;
    }
    try {
      const forecast = mode === "attack"
        ? previewPlayerAttack(state, activeMap, unit.id, target.id)
        : mode === "skill" && selectedSkillId
          ? previewPlayerSkill(state, activeMap, unit.id, selectedSkillId, target.id)
          : undefined;
      const selectedSkill = selectedSkillId
        ? getPlayerSkills(state, unit.id).find((entry) => entry.id === selectedSkillId)?.skill
        : undefined;
      const enemyTarget = state.enemies.find((enemy) => enemy.id === target.id);
      const enemyCounter = mode === "attack" && enemyTarget
        ? previewEnemyCounter(state, activeMap, enemyTarget.id, unit.id)
        : null;
      const angleTag = enemyTarget &&
        (enemyTarget.rank === "boss" || enemyTarget.rank === "mini-boss")
        ? `Boss Half · ${forecast?.angle ?? "front"}`
        : `${forecast?.angle ?? "front"}`;
      const angleExplanation = enemyTarget &&
        (enemyTarget.rank === "boss" || enemyTarget.rank === "mini-boss")
        ? "Mini-bosses and bosses take half flank/rear damage bonuses; they get no flank accuracy or rear critical bonus."
        : forecast?.angle === "rear"
          ? "Rear attacks gain 25% damage and 10% critical chance."
          : forecast?.angle === "flank"
            ? "Flank attacks gain 10% damage and 5% accuracy."
            : "Front attacks receive no angle bonus.";
      const skillName = selectedSkill?.name ?? "Basic Attack";
      if (forecast) {
        const followUp =
          mode === "attack" &&
          getEffectiveSpeed(unit) >= getEffectiveSpeed(target) + 5 &&
          unit.stm >= 10;
        return `
          <p class="eyebrow">ATTACK FORECAST</p>
          <h3>${escapeHtml(skillName ?? "Attack")} <span>→ ${escapeHtml(target.name)}</span></h3>
          <div class="forecast-stats">
            <div><span>Hit chance</span><strong>${forecast.hitChance}%</strong></div>
            <div><span>${selectedSkill?.chargeTurns ? "Damage on resolution" : "Damage on hit"}</span><strong>${forecast.damage}</strong></div>
            <div><span>Critical chance</span><strong>${forecast.critChance}%</strong></div>
            <div><span>Critical damage</span><strong>${forecast.criticalDamage}</strong></div>
            <div><span>Follow-up</span><strong>${followUp ? "Eligible" : "No"}</strong></div>
            <div title="${escapeHtml(angleExplanation)}"><span>Angle</span><strong>${escapeHtml(angleTag)}${target.guarded ? " · Guarded" : ""}</strong></div>
            <div title="Estimated enemy basic attack if it stays in range for its next turn; this is not immediate retaliation."><span>Counter threat</span><strong>${enemyCounter ? `${enemyCounter.damage} dmg · ${enemyCounter.hitChance}%` : "Out of range"}</strong></div>
            <div><span>Target HP</span><strong>${target.hp}/${target.maxHp}</strong></div>
          </div>
          <p class="forecast-note">${selectedSkill?.chargeTurns
            ? `Charge: resolves at the start of your next phase. The caster cannot act again this turn; Stun, Silence on Mana charges, Sleep, Paralysis, Freeze, or falling interrupts it. Shock has a 30% interrupt chance. Allies are not hit. The damage figure is an estimate.`
            : `Battle rolls are resolved when confirmed. Counter threat assumes the enemy stays in basic-attack range for its next turn. ${state.weather === "sandstorm" ? "Sandstorm applies -10% accuracy to all attacks." : state.weather === "night" ? "Night limits vision to 3 tiles and applies -10% accuracy to attacks from 2 or more tiles." : state.weather === "rain" ? "Rain leaves units Wet for 3 turns." : "Weather is clear."} Forest targets at 2 or more tiles receive -15% ranged accuracy. An eligible follow-up occurs only if the target survives the first hit.`}</p>
          ${confirmable ? `<button class="confirm-button" type="button" data-action="confirm-target" ${!isPlayerReady(unit) ? "disabled" : ""}>Confirm ${escapeHtml(skillName ?? "Attack")}</button>` : ""}
        `;
      }
      const actionLabel = mode === "item"
        ? getBattleInventory(state).find((item) => item.id === selectedItemId)?.name
        : skillName;
      const remedyOptions = mode === "item" && selectedItemId === "remedy"
        ? getPlayerItemCleansableStatuses(state, "remedy", target.id)
        : [];
      const remedyControls = remedyOptions.length
        ? `<fieldset class="remedy-statuses"><legend>Choose up to 3 statuses to remove</legend>${remedyOptions.map((status) => `
            <label><input type="checkbox" data-remedy-status="${status}" ${selectedRemedyStatuses.includes(status) ? "checked" : ""}>${escapeHtml(status[0]?.toUpperCase() ?? "")}${escapeHtml(status.slice(1))}</label>
          `).join("")}</fieldset>`
        : "";
      const invalidRemedySelection = mode === "item" &&
        selectedItemId === "remedy" &&
        selectedRemedyStatuses.length === 0;
      return `
        <p class="eyebrow">${mode === "item" ? "ITEM TARGET" : "SKILL TARGET"}</p>
        <h3>${escapeHtml(actionLabel ?? "Action")} <span>→ ${escapeHtml(target.name)}</span></h3>
        <p class="forecast-note">${target.hp <= 0 ? `Death countdown: ${(target as SlicePlayer).fallCountdown ?? 0} turn(s).` : `Current HP: ${target.hp}/${target.maxHp}.`}</p>
        ${remedyControls}
        <button class="confirm-button" type="button" data-action="confirm-target" ${!isPlayerReady(unit) || invalidRemedySelection ? "disabled" : ""}>Confirm ${escapeHtml(actionLabel ?? "action")}</button>
      `;
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">${escapeHtml(detail)}</p>`;
    }
  }

  function renderOutcome(): void {
    let content = "";
    if (retreated) {
      content = `
          <p class="eyebrow">BACK AT CAMP</p>
          <h2 id="outcome-title">You left ${escapeHtml(activeMap.title)}.</h2>
          <p>No battle rewards were claimed. The autosave was cleared.</p>
          <button type="button" data-action="new-battle">Start a new test battle</button>
          <button type="button" data-action="choose-chapter">Choose another battle</button>
      `;
    } else if (state.phase === "victory" && state.rewards) {
      const rewards = state.rewards;
      if (activeMap.id !== "m3-mechanics-lab") {
        const guildRewards: GuildBattleRewards = {
          victory: true,
          gold: rewards.gold,
          defeatedMiniBossIds: state.enemies
            .filter((enemy) => enemy.defeated && enemy.rank === "mini-boss")
            .map((enemy) => `${activeMap.id}:${enemy.id}`),
          defeatedBossIds: state.enemies
            .filter((enemy) => enemy.defeated && enemy.rank === "boss")
            .map((enemy) => `${activeMap.id}:${enemy.id}`),
          drops: rewards.drops,
          carriedSupplies: state.usesGuildInventory ? state.inventory : undefined,
          playerProgress: getGuildProgress(rewards.experiencePerUnit),
          woundedUnitIds: state.players.filter((player) => player.wounded).map((player) => player.id),
          region: activeMap.region ?? "whispering-forest",
          reconUsedRegion: state.reconRegion,
          clearedCampaignNodeId: activeMap.id,
          eligibleCurioDrop: state.enemies.some((enemy) =>
            enemy.defeated && (enemy.rank === "elite" || enemy.rank === "mini-boss"),
          ),
        };
        const nextGuild = completeGuildBattle(guildState, state.battleId, guildRewards);
        if (nextGuild !== guildState) {
          const isCampaignEncounter = FULL_CAMPAIGN_NODES.some((node) => node.id === activeMap.id) ||
            SIDE_MISSION_NODES.some((side) => side.id === activeMap.id);
          guildState = isCampaignEncounter
            ? {
                ...nextGuild,
                currentLocationId: getWorldLocationForRegion(
                  activeMap.region ?? "whispering-forest",
                  "wilderness",
                ).id,
              }
            : nextGuild;
          persistBattleAndGuild(state);
        }
      }
      content = `
          <header class="outcome-dialog__header">
            <p class="eyebrow">BATTLE COMPLETE</p>
            <h2 id="outcome-title">Victory · ${escapeHtml(activeMap.title)}</h2>
          </header>
          <section class="outcome-dialog__rewards" aria-label="Battle rewards">
            <p class="eyebrow">REWARDS</p>
            <div><strong>${rewards.gold}</strong><span>gold</span></div>
            <div><strong>${rewards.experiencePerUnit}</strong><span>XP per survivor</span></div>
            ${rewards.drops.length ? `<p>Materials · ${rewards.drops.map(escapeHtml).join(", ")}</p>` : ""}
          </section>
          ${FULL_CAMPAIGN_NODES.find((node) => node.id === activeMap.id)?.closingScene ? `<p class="outcome-dialog__note">${escapeHtml(FULL_CAMPAIGN_NODES.find((node) => node.id === activeMap.id)!.closingScene)}</p>` : ""}
          ${rewards.levelUps.length ? `<p class="outcome-dialog__note"><strong>Level ups</strong> · ${rewards.levelUps.map((levelUp) => `${escapeHtml(levelUp.unitName)} → Lv ${levelUp.level}`).join(", ")}</p>` : ""}
          <div class="outcome-dialog__actions">
            <button type="button" class="outcome-dialog__primary" data-action="open-world-map">Return to world map</button>
            <button type="button" data-action="new-battle">Play this battle again</button>
            <button type="button" data-action="choose-chapter">Choose another battle</button>
          </div>
      `;
    } else if (state.phase === "defeat") {
      content = `
          <header class="outcome-dialog__header">
            <p class="eyebrow">PARTY DEFEATED</p>
            <h2 id="outcome-title">The party can no longer continue.</h2>
          </header>
          <p class="outcome-dialog__note">Retry the battle without a penalty, or retreat to camp without rewards.</p>
          <div class="outcome-dialog__actions">
            <button type="button" class="outcome-dialog__primary" data-action="retry">Retry battle</button>
            <button type="button" data-action="retreat">Retreat to camp</button>
            <button type="button" data-action="choose-chapter">Choose another battle</button>
          </div>
      `;
    }
    if (!content) {
      outcomeDialog.innerHTML = "";
      if (outcomeDialog.open) {
        outcomeDialog.close();
      }
      return;
    }
    outcomeDialog.className = `outcome-dialog outcome-dialog--${state.phase}`;
    outcomeDialog.innerHTML = content;
    if (!outcomeDialog.open) {
      outcomeDialog.showModal();
      outcomeDialog.querySelector<HTMLButtonElement>("button")?.focus();
    }
  }

  function beginTargeting(nextMode: InteractionMode, skillId?: string, itemId?: string): void {
    const unit = selectedPlayer();
    if (!unit || !isPlayerReady(unit)) {
      message = "Select an available unit before choosing an action.";
      render();
      return;
    }
    mode = nextMode;
    selectedTargetId = null;
    selectedSkillId = skillId ?? null;
    selectedItemId = itemId ?? null;
    selectedRemedyStatuses = [];
    const options = nextMode === "attack"
      ? getPlayerAttackTargets(state, unit.id)
      : nextMode === "skill" && skillId
        ? getPlayerSkillTargets(state, unit.id, skillId)
        : nextMode === "item" && itemId
          ? getPlayerItemTargets(state, unit.id, itemId)
          : [];
    if (options.length === 0) {
      message = nextMode === "attack"
        ? "No enemies are in basic attack range. Move closer or use another action."
        : nextMode === "skill"
          ? "No valid targets are in range for that skill."
          : "No valid allies are in range for that item.";
      resetTargeting();
    } else if (options.length === 1 && options[0]?.id === unit.id && nextMode === "skill") {
      try {
        void commit(usePlayerSkill(state, activeMap, unit.id, skillId!, unit.id));
        return;
      } catch (error: unknown) {
        reportError(error);
        return;
      }
    } else {
      const name = nextMode === "attack"
        ? "basic attack"
        : nextMode === "skill"
          ? getPlayerSkills(state, unit.id).find((entry) => entry.id === skillId)?.skill.name ?? "skill"
          : getBattleInventory(state).find((item) => item.id === itemId)?.name ?? "item";
      message = `Choose a highlighted target for ${name}.`;
    }
    render();
  }

  function handleTileClick(position: GridPosition): void {
    handleTileHover(position);
    if (resolvingPhase || interactionLocked || retreated) {
      return;
    }
    if (mode !== "attack" && mode !== "skill" && mode !== "item") {
      battleActionsDismissed = true;
    }
    const playerAtPosition = state.players.find(
      (player) => !player.defeated && samePosition(player.position, position),
    );
    const enemyAtPosition = getVisibleEnemies(state).find(
      (enemy) => !enemy.defeated && enemy.hp > 0 && samePosition(enemy.position, position),
    );
    if (selectedEnemyId && !playerAtPosition && !enemyAtPosition) {
      const enemy = getVisibleEnemies(state).find((candidate) => candidate.id === selectedEnemyId);
      selectedEnemyId = null;
      message = `${enemy?.name ?? "Enemy"} range preview is closed. Select a party member to act.`;
      render();
      return;
    }
    if (playerAtPosition && mode !== "skill" && mode !== "item") {
      const showActions = selectedUnitId === null || selectedUnitId === playerAtPosition.id;
      battleActionsDismissed = !showActions;
      if (playerAtPosition.id === selectedUnitId && mode === "move") {
        mode = "inspect";
        message = `${playerAtPosition.name}'s movement preview is closed. Select them again to reopen it.`;
        render();
      } else {
        selectPlayer(playerAtPosition.id, showActions);
      }
      return;
    }

    if (
      enemyAtPosition &&
      mode !== "attack" &&
      mode !== "skill" &&
      mode !== "item"
    ) {
      selectEnemyForPreview(enemyAtPosition.id);
      return;
    }

    const unit = selectedPlayer();
    if (!unit) {
      resetTargeting();
      message = "Select a party member first.";
      render();
      return;
    }
    try {
      if (
        enemyAtPosition &&
        (mode === "inspect" || mode === "move" || mode === "attack") &&
        getPlayerAttackTargets(state, unit.id).some(
          (enemy) => enemy.id === enemyAtPosition.id,
        )
      ) {
        mode = "attack";
        selectedTargetId = enemyAtPosition.id;
        selectedSkillId = null;
        selectedItemId = null;
        message = `${enemyAtPosition.name} selected. Review the forecast and confirm the attack.`;
        render();
        return;
      }
      if (mode === "move") {
        const reachable = getReachablePlayerTiles(state, activeMap, unit.id).find(
          (tile) => samePosition(tile.position, position),
        );
        if (!reachable) {
          message = enemyAtPosition
            ? `${enemyAtPosition.name} is not in attack range yet. Move to a blue tile first.`
            : "Select a blue tile to move, or a red enemy to attack.";
          render();
          return;
        }
        const report = movePlayer(state, activeMap, unit.id, position);
        void commit(report, {
          unitId: unit.id,
          path: reachable.path,
        });
        return;
      }
      if (mode === "inspect" && enemyAtPosition) {
        selectedTargetId = enemyAtPosition.id;
        message = `${enemyAtPosition.name}: ${enemyAtPosition.hp}/${enemyAtPosition.maxHp} HP. Move into range to attack.`;
        render();
        return;
      }
      if (mode === "skill" && selectedSkillId) {
        const target = playerAtPosition ?? enemyAtPosition;
        const option = currentTargets().find((candidate) => candidate.id === target?.id);
        if (target && option) {
          selectedTargetId = target.id;
          message = `${target.name} selected. Review the skill and confirm.`;
          render();
          return;
        }
      }
      if (mode === "item" && selectedItemId && playerAtPosition) {
        const option = getPlayerItemTargets(state, unit.id, selectedItemId)
          .find((candidate) => candidate.id === playerAtPosition.id);
        if (option) {
          selectedTargetId = playerAtPosition.id;
          selectedRemedyStatuses = [];
          message = `${playerAtPosition.name} selected. Confirm item use.`;
          render();
          return;
        }
      }
      message = "That tile is not a valid target for the selected action.";
      render();
    } catch (error: unknown) {
      reportError(error);
    }
  }

  function confirmTarget(): void {
    const unit = selectedPlayer();
    const target = getSelectedTarget();
    if (!unit || !target) {
      message = "Select a valid target first.";
      render();
      return;
    }
    try {
      if (mode === "attack") {
        void commit(basicAttack(state, activeMap, unit.id, target.id));
      } else if (mode === "skill" && selectedSkillId) {
        void commit(usePlayerSkill(state, activeMap, unit.id, selectedSkillId, target.id));
      } else if (mode === "item" && selectedItemId) {
        const statusesToCleanse = selectedItemId === "remedy"
          ? selectedRemedyStatuses
          : undefined;
        void commit(usePlayerItem(
          state,
          activeMap,
          unit.id,
          selectedItemId,
          target.id,
          undefined,
          statusesToCleanse,
        ));
      }
    } catch (error: unknown) {
      reportError(error);
    }
  }

  function undoSelectedMovement(): void {
    const unit = selectedPlayer();
    if (!unit?.movementUndo) {
      return;
    }
    try {
      state = undoPlayerMovement(state, unit.id);
      mode = "move";
      message = `${unit.name}'s movement was cancelled. Choose another tile or take an action.`;
      render();
      queueSave(state);
    } catch (error: unknown) {
      reportError(error);
    }
  }

  async function resolveEnemyPhase(prepare = true): Promise<void> {
    if (
      (prepare ? state.phase !== "player" : state.phase !== "enemy") ||
      resolvingPhase ||
      interactionLocked ||
      retreated
    ) {
      return;
    }
    resolvingPhase = true;
    enemyThreatVisible = false;
    selectedEnemyId = null;
    selectedUnitId = null;
    resetTargeting();
    void showPhaseNotice(
      state.ambushFirstPhasePending ? "AMBUSH · ENEMY PHASE" : "ENEMY PHASE",
      "enemy",
    );
    message = prepare
      ? "Player actions complete. The Enemy Phase is about to begin…"
      : state.ambushFirstPhasePending
        ? "Ambush! Enemies strike before the first Player Phase."
        : `Enemy Phase ${state.turn} resumes.`;
    render();
    try {
      if (prepare) {
        await delay(PHASE_START_DELAY_MS);
        state = prepareEnemyPhase(state, activeMap);
        message = state.phase === "enemy"
          ? `Enemy Phase ${state.turn} begins. Watch each enemy take its turn.`
          : state.phase === "victory"
            ? "The objective is complete."
            : "The party can no longer continue.";
        render();
        queueSave(state);
      } else {
        render();
      }

      for (const enemyId of getEnemyTurnOrder(state)) {
        if (state.phase !== "enemy") {
          break;
        }
        const enemy = state.enemies.find((candidate) => candidate.id === enemyId);
        if (!enemy || enemy.hp <= 0 || enemy.defeated) {
          continue;
        }
        selectedTargetId = enemyId;
        message = `${enemy.name} is taking its turn…`;
        render();
        await delay(ENEMY_ACTION_DELAY_MS);
        const previousLogEntry = state.log[0];
        const resolution = resolveEnemyTurn(state, activeMap, enemyId);
        for (const position of resolution.movementPath) {
          state = {
            ...resolution.movementState,
            enemies: resolution.movementState.enemies.map((candidate) =>
              candidate.id === enemyId ? { ...candidate, position } : candidate,
            ),
          };
          message = `${enemy.name} advances.`;
          render();
          await delay(ENEMY_MOVE_STEP_MS);
        }
        state = resolution.state;
        message = state.log[0] !== previousLogEntry
          ? state.log[0] ?? `${enemy.name} finishes its turn.`
          : resolution.movementPath.length > 0
            ? `${enemy.name} advances but cannot reach a target.`
            : `${enemy.name} holds position.`;
        render();
        queueSave(state);
        await delay(ENEMY_ACTION_DELAY_MS);
      }

      if (state.phase === "enemy") {
        selectedTargetId = null;
        message = "Enemy actions complete. Resolving turn effects…";
        render();
        await delay(PHASE_START_DELAY_MS);
        state = finishEnemyPhase(state, activeMap);
        message = state.phase === "player"
          ? `Player Phase ${state.turn} begins. Select a unit to move or act.`
          : "The party can no longer continue.";
        selectedUnitId = null;
        resetTargeting();
        render();
        queueSave(state);
        if (state.phase === "player") {
          await showPhaseNotice("PLAYER PHASE", "player");
        }
      } else {
        selectedTargetId = null;
        selectedUnitId = null;
        resetTargeting();
        render();
      }
    } catch (error: unknown) {
      reportError(error);
    } finally {
      resolvingPhase = false;
      render();
    }
  }

  async function retreat(): Promise<void> {
    try {
      await saveQueue;
      await guildSaveQueue;
      if (activeMap.id !== "m3-mechanics-lab") {
        const nextGuild = completeGuildBattle(
          guildState,
          state.battleId,
          {
            victory: false,
            defeat: state.phase === "defeat",
            reconUsedRegion: state.reconRegion,
            carriedSupplies: state.usesGuildInventory ? state.inventory : undefined,
            woundedUnitIds: state.players.filter((player) => player.wounded).map((player) => player.id),
          },
        );
        if (nextGuild !== guildState) {
          guildState = nextGuild;
          await saveGuild(guildState, activeSaveSlot);
        }
      }
      await deleteBattleSave(activeMap.id, activeSaveSlot);
      retreated = true;
      enemyThreatVisible = false;
      selectedEnemyId = null;
      message = "The battle save was cleared. No rewards were claimed.";
      render();
    } catch (error: unknown) {
      reportError(error);
      saveStatus.textContent = `Unable to clear autosave: ${error instanceof Error ? error.message : String(error)}`;
    }
  }

  async function startNewBattle(): Promise<void> {
    try {
      await saveQueue;
      await guildSaveQueue;
      await deleteBattleSave(activeMap.id, activeSaveSlot);
      state = createGuildBattleState(activeMap);
      enemyThreatVisible = false;
      selectedEnemyId = null;
      battleLogOpen = false;
      selectedUnitId = null;
      selectedTargetId = null;
      selectedSkillId = null;
      selectedItemId = null;
      mode = "inspect";
      retreated = false;
      message = `A new ${activeMap.title} test battle is ready.`;
      render();
      queueSave(state);
      if (state.phase === "enemy") {
        void resolveEnemyPhase(false);
      }
    } catch (error: unknown) {
      reportError(error);
      saveStatus.textContent = `Unable to start a new battle: ${error instanceof Error ? error.message : String(error)}`;
    }
  }

  async function loadSelectedChapter(): Promise<void> {
    if (resolvingPhase || interactionLocked) {
      return;
    }
    const map = chapterById.get(chapterSelect.value);
    if (!map) {
      message = `No standalone battle exists for "${chapterSelect.value}".`;
      saveStatus.textContent = message;
      render();
      return;
    }
    try {
      await saveQueue;
      await guildSaveQueue;
      const saved = await loadBattle(map.id, activeSaveSlot);
      activeMap = map;
      view.setMap(activeMap);
      state = saved?.state ?? createGuildBattleState(activeMap);
      selectedUnitId = null;
      selectedTargetId = null;
      selectedSkillId = null;
      selectedItemId = null;
      mode = "inspect";
      retreated = false;
      enemyThreatVisible = false;
      selectedEnemyId = null;
      battleLogOpen = false;
      message = saved
        ? `Restored ${activeMap.title} from autosave.`
        : `${activeMap.title} is ready.`;
      saveStatus.textContent = saved
        ? `Restored · ${new Date(saved.savedAt).toLocaleString()}`
        : "Autosave ready · no previous battle";
      render();
      if (!saved) {
        queueSave(state);
      }
      if (state.phase === "enemy") {
        void resolveEnemyPhase(false);
      }
    } catch (error: unknown) {
      reportError(error);
      saveStatus.textContent =
        `Unable to load ${map.title}: ${error instanceof Error ? error.message : String(error)}`;
    }
  }

  forecastPanel.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.dataset.remedyStatus || !selectedTargetId) {
      return;
    }
    const availableStatuses = getPlayerItemCleansableStatuses(
      state,
      "remedy",
      selectedTargetId,
    );
    const selectedStatuses = Array.from(
      forecastPanel.querySelectorAll<HTMLInputElement>("[data-remedy-status]:checked"),
    ).flatMap((checkbox) => {
      const status = availableStatuses.find((candidate) =>
        candidate === checkbox.dataset.remedyStatus,
      );
      return status ? [status] : [];
    });
    if (selectedStatuses.length > 3) {
      input.checked = false;
      message = "Remedy can remove at most three statuses.";
      render();
      return;
    }
    selectedRemedyStatuses = selectedStatuses;
    render();
  });

  root.addEventListener("keydown", (event) => {
    if (
      event.key.toLowerCase() !== "r" ||
      infoDialog.open ||
      activePage !== null ||
      outcomeDialog.open ||
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement ||
      event.target instanceof HTMLButtonElement
    ) {
      return;
    }
    const position = hoveredPosition ?? selectedPlayer()?.position;
    if (!position) return;
    event.preventDefault();
    inspectTileAtPosition(position);
  });

  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && controlsHelpDialog.open) {
      event.preventDefault();
      controlsHelpDialog.close();
      return;
    }

    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      infoDialog.open ||
      activePage !== null ||
      outcomeDialog.open ||
      phaseConfirmDialog.open ||
      controlsHelpDialog.open ||
      resolvingPhase ||
      interactionLocked
    ) {
      return;
    }

    if (event.key === "Escape") {
      if (mode === "attack" || mode === "skill" || mode === "item") {
        const cancelButton = root.querySelector<HTMLButtonElement>('[data-action="cancel"]');
        if (cancelButton && !cancelButton.disabled) {
          event.preventDefault();
          cancelButton.click();
        }
      } else if (selectedUnitId || selectedEnemyId) {
        event.preventDefault();
        selectedUnitId = null;
        selectedEnemyId = null;
        selectedTargetId = null;
        resetTargeting();
        render();
      }
      return;
    }

    if (
      (event.key === "Enter" || event.key === " ") &&
      !(event.target instanceof HTMLButtonElement) &&
      !(event.target instanceof HTMLInputElement) &&
      !(event.target instanceof HTMLTextAreaElement) &&
      !(event.target instanceof HTMLSelectElement) &&
      (mode === "attack" || mode === "skill" || mode === "item") &&
      getSelectedTarget()
    ) {
      event.preventDefault();
      confirmTarget();
    }
  });

  root.addEventListener("keydown", (event) => {
    if (
      (!/^[1-6]$/.test(event.key) && event.key !== "?") ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      infoDialog.open ||
      activePage !== null ||
      outcomeDialog.open ||
      phaseConfirmDialog.open ||
      controlsHelpDialog.open ||
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement ||
      (event.target instanceof HTMLElement && event.target.isContentEditable)
    ) {
      return;
    }

    if (event.key === "?") {
      event.preventDefault();
      controlsHelpDialog.showModal();
      return;
    }

    if (event.key === "2" || event.key === "4") {
      const details = root.querySelector<HTMLDetailsElement>(
        `[data-action-details="${event.key === "2" ? "skills" : "items"}"]`,
      );
      if (!details || battleActions.hidden) return;
      event.preventDefault();
      const shouldOpen = !details.open;
      root.querySelectorAll<HTMLDetailsElement>("[data-action-details]").forEach((other) => {
        other.open = shouldOpen && other === details;
      });
      return;
    }

    const action = {
      "1": "begin-attack",
      "3": "guard",
      "5": "wait",
      "6": "undo-movement",
    }[event.key];
    const button = action
      ? root.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)
      : null;
    if (!button || button.disabled) return;
    event.preventDefault();
    button.click();
  });

  root.addEventListener("click", async (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    if (resolvingPhase || interactionLocked) {
      return;
    }
    const button = event.target.closest<HTMLButtonElement>("button");
    if (!button || !root.contains(button) || button.disabled) {
      return;
    }

    const worldLocationId = button.dataset.worldLocation;
    if (worldLocationId) {
      const location = WORLD_LOCATIONS.find((candidate) => candidate.id === worldLocationId);
      if (location) {
        selectedWorldLocationId = location.id;
        worldMapView = "map";
        renderWorldMap();
      }
      return;
    }

    const worldAction = button.dataset.worldAction;
    if (worldAction) {
      const cityId = guildState.currentLocationId;
      switch (worldAction) {
        case "travel": {
          const next = travelGuildToLocation(guildState, selectedWorldLocationId);
          if (next !== guildState) {
            guildState = isCityLocationId(next.currentLocationId)
              ? prepareCityServices(next, next.currentLocationId)
              : next;
            selectedWorldLocationId = guildState.currentLocationId;
            worldMapView = "map";
            persistGuild();
            renderWorldMap();
          }
          break;
        }
        case "adventure": {
          if (!isCityLocationId(cityId)) break;
          worldMapView = "adventure";
          activeGuildRegion = getWorldLocation(cityId).region;
          const next = setGuildQuestRegion(guildState, activeGuildRegion);
          if (next !== guildState) {
            guildState = next;
            persistGuild();
          }
          renderWorldMap();
          break;
        }
        case "guild-hall":
          openGuildHall();
          break;
        case "guild-shop":
          openCityMarket();
          break;
        case "event":
          worldMapView = "event";
          renderWorldMap();
          break;
        case "camp":
          worldMapView = "camp";
          renderWorldMap();
          break;
        case "back":
          worldMapView = "map";
          renderWorldMap();
          break;
        case "hire-recruit": {
          if (!isCityLocationId(cityId)) break;
          const next = hireCityRecruitCandidate(guildState, cityId);
          if (next === guildState) {
            message = `Recruiting requires an available candidate and ${GUILD_RECRUITMENT_FEE} gold.`;
          } else {
            guildState = next;
            persistGuild();
          }
          renderWorldMap();
          break;
        }
        case "claim-festival": {
          if (!isCityLocationId(cityId)) break;
          guildState = claimCityFestival(guildState, cityId);
          persistGuild();
          renderWorldMap();
          break;
        }
        case "buy-merchant": {
          if (!isCityLocationId(cityId)) break;
          const next = buyCityMerchantOffer(guildState, cityId);
          if (next === guildState) {
            message = "The merchant offer is unavailable, already claimed, or beyond your current gold.";
          } else {
            guildState = next;
            persistGuild();
          }
          renderWorldMap();
          break;
        }
      }
      return;
    }

    const menuAction = button.dataset.menuAction;
    if (menuAction) {
      switch (menuAction) {
        case "enter":
          renderGameMenu("home");
          break;
        case "home":
          renderGameMenu("home");
          break;
        case "extras":
          renderGameMenu("extras");
          break;
        case "open-compendium": {
          const category = button.dataset.category;
          if (category === "bestiary" || category === "equipment" || category === "classes") {
            compendiumCategory = category;
            compendiumClassSection = "classes";
            selectedCompendiumEntryId = null;
            renderGameMenu("compendium");
          }
          break;
        }
        case "select-guide-topic": {
          const topic = FIELD_GUIDE_TOPICS.find(
            (candidate) => candidate.id === button.dataset.guideTopic,
          );
          if (!topic) {
            console.error(
              `Wardfire received an unknown Field Guide topic "${button.dataset.guideTopic}".`,
            );
            break;
          }
          selectedFieldGuideTopic = topic.id;
          renderGameMenu("tutorial");
          root.querySelector<HTMLButtonElement>(
            `[data-guide-topic="${topic.id}"]`,
          )?.focus();
          break;
        }
        case "compendium-section": {
          const section = button.dataset.section;
          if (section === "classes" || section === "subclasses") {
            compendiumCategory = "classes";
            compendiumClassSection = section;
            selectedCompendiumEntryId = null;
            renderGameMenu("compendium");
          }
          break;
        }
        case "select-compendium-entry":
          selectedCompendiumEntryId = button.dataset.entryId ?? null;
          renderGameMenu("compendium");
          break;
        case "new-campaign":
          renderGameMenu("character-create");
          break;
        case "new-game":
          gameMenuIntent = "new-game";
          selectedGameMode = "campaign";
          renderGameMenu("modes");
          break;
        case "new-campaign-mode":
          openSaveManager("new-game");
          break;
        case "title":
          renderGameMenu("title");
          break;
        case "quit":
          renderGameMenu("title");
          break;
        case "continue":
          setActivePage(null);
          canvas.focus({ preventScroll: true });
          if (state.phase === "enemy") void resolveEnemyPhase(false);
          break;
        case "restart-chapter":
          renderGameMenu("restart-confirm");
          break;
        case "confirm-restart":
          setActivePage(null);
          void startNewBattle();
          break;
        case "modes":
          gameMenuIntent = "play";
          renderGameMenu("modes");
          break;
        case "select-mode": {
          const modeChoice = button.dataset.mode;
          if (modeChoice === "campaign" || modeChoice === "skirmish" || modeChoice === "events") {
            selectedGameMode = modeChoice;
            renderGameMenu("modes");
          }
          break;
        }
        case "campaign":
          openWorldMap();
          break;
        case "skirmish":
          renderGameMenu("skirmish");
          break;
        case "start-skirmish": {
          const selection = gameMenuContent.querySelector<HTMLSelectElement>("[data-menu-chapter]");
          if (!selection || !chapterById.has(selection.value)) {
            message = "Choose a valid battle before loading it.";
            render();
            return;
          }
          chapterSelect.value = selection.value;
          setActivePage(null);
          void loadSelectedChapter();
          break;
        }
        case "saves":
          openSaveManager("manage");
          break;
        case "copy-data":
          openSaveManager("copy", selectedSaveSlot);
          break;
        case "erase-data":
          openSaveManager("erase", selectedSaveSlot);
          break;
        case "save-manager":
          renderGameMenu("saves");
          break;
        case "begin-new-game-slot": {
          rememberSaveSlot(selectedSaveSlot);
          const targetSummary = saveSlotSummaries.find((summary) => summary.id === selectedSaveSlot);
          hasExistingCampaign = Boolean(targetSummary?.battle || targetSummary?.guild);
          renderGameMenu("character-create");
          break;
        }
        case "select-save-slot": {
          const slot = SAVE_SLOT_IDS.find((candidate) => candidate === button.dataset.slotId);
          if (slot) {
            selectedSaveSlot = slot;
            renderGameMenu("saves");
          }
          break;
        }
        case "load-selected":
          try {
            await loadSaveSlot(selectedSaveSlot);
          } catch (error: unknown) {
            const detail = error instanceof Error ? error.message : String(error);
            saveStatus.textContent = `Unable to load ${slotLabelForUi(selectedSaveSlot)}: ${detail}`;
            console.error("Wardfire could not load the selected save slot.", error);
            renderGameMenu("saves");
          }
          break;
        case "save-selected":
          renderGameMenu("save-confirm");
          break;
        case "confirm-save":
          try {
            await Promise.all([saveQueue, guildSaveQueue]);
            if (selectedSaveSlot !== activeSaveSlot && hasExistingCampaign) {
              await copySaveSlot(activeSaveSlot, selectedSaveSlot);
            } else {
              if (selectedSaveSlot !== activeSaveSlot) await deleteSaveSlot(selectedSaveSlot);
              await saveBattleAndGuild(state, guildState, selectedSaveSlot);
            }
            rememberSaveSlot(selectedSaveSlot);
            hasExistingCampaign = true;
            saveStatus.textContent = `Saved campaign to ${slotLabelForUi(selectedSaveSlot)}.`;
            await refreshSaveSlotSummaries();
            renderGameMenu("saves");
          } catch (error: unknown) {
            const detail = error instanceof Error ? error.message : String(error);
            saveStatus.textContent = `Save failed: ${detail}`;
            console.error("Wardfire could not save to the selected slot.", error);
            renderGameMenu("save-confirm");
          }
          break;
        case "copy-selected":
          renderGameMenu("copy-confirm");
          break;
        case "confirm-copy":
          try {
            await Promise.all([saveQueue, guildSaveQueue]);
            await copySaveSlot(copySourceSaveSlot, selectedSaveSlot);
            saveStatus.textContent = `Copied ${slotLabelForUi(copySourceSaveSlot)} to ${slotLabelForUi(selectedSaveSlot)}.`;
            if (selectedSaveSlot === activeSaveSlot) {
              await loadSaveSlot(selectedSaveSlot);
            }
            await refreshSaveSlotSummaries();
            saveManagerMode = "copy";
            setActivePage("game-menu");
            renderGameMenu("saves");
          } catch (error: unknown) {
            const detail = error instanceof Error ? error.message : String(error);
            saveStatus.textContent = `Copy failed: ${detail}`;
            console.error("Wardfire could not copy the selected save slot.", error);
            renderGameMenu("copy-confirm");
          }
          break;
        case "erase-selected":
          renderGameMenu("erase-confirm");
          break;
        case "confirm-erase":
          try {
            await Promise.all([saveQueue, guildSaveQueue]);
            await deleteSaveSlot(selectedSaveSlot);
            if (selectedSaveSlot === activeSaveSlot) {
              guildState = createGuildState(initialRoster);
              activeMap = chapterOne;
              state = createGuildBattleState(chapterOne);
              view.setMap(activeMap);
              chapterSelect.value = chapterOne.id;
              hasExistingCampaign = false;
            }
            saveStatus.textContent = `${slotLabelForUi(selectedSaveSlot)} erased.`;
            await refreshSaveSlotSummaries();
            saveManagerMode = "erase";
            setActivePage("game-menu");
            renderGameMenu("saves");
          } catch (error: unknown) {
            const detail = error instanceof Error ? error.message : String(error);
            saveStatus.textContent = `Erase failed: ${detail}`;
            console.error("Wardfire could not erase the selected save slot.", error);
            renderGameMenu("erase-confirm");
          }
          break;
        case "save-current":
          try {
            await Promise.all([saveQueue, guildSaveQueue]);
            await saveBattleAndGuild(state, guildState, activeSaveSlot);
            saveStatus.textContent = `Saved · ${new Date().toLocaleTimeString()}`;
            await refreshSaveSlotSummaries();
            renderGameMenu("saves");
          } catch (error: unknown) {
            const detail = error instanceof Error ? error.message : String(error);
            saveStatus.textContent = `Save failed: ${detail}`;
            message = `Battle state could not be saved: ${detail}`;
            renderGameMenu("saves");
          }
          break;
        case "save-and-home":
          void saveAndReturnHome();
          break;
        case "guild":
          openGuildHall();
          break;
        case "tutorial":
          renderGameMenu("tutorial");
          break;
        case "settings":
          renderGameMenu("settings");
          break;
      }
      return;
    }

    const unitId = button.dataset.selectUnit;
    if (unitId) {
      selectPlayer(unitId);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const player = state.players.find((candidate) => candidate.id === unitId);
          if (player && selectedUnitId === unitId) {
            view.centerOn(player.position);
          }
        });
      });
      return;
    }
    const infoEnemyId = button.dataset.infoEnemy;
    if (infoEnemyId) {
      const enemy = state.enemies.find((unit) => unit.id === infoEnemyId);
      if (enemy) {
        showEnemyInfo(enemy);
      }
      return;
    }
    const skillId = button.dataset.skill;
    if (skillId) {
      beginTargeting("skill", skillId);
      return;
    }
    const itemId = button.dataset.item;
    if (itemId) {
      beginTargeting("item", undefined, itemId);
      return;
    }
    switch (button.dataset.action) {
      case "enemy-threat":
        enemyThreatVisible = !enemyThreatVisible;
        selectedEnemyId = null;
        message = enemyThreatVisible
          ? "Red danger tiles show where enemies can attack this turn."
          : "Enemy danger range hidden.";
        render();
        break;
      case "field-options":
        openGameMenu("options");
        break;
      case "undo-movement":
        undoSelectedMovement();
        break;
      case "toggle-log":
        battleLogOpen = !battleLogOpen;
        render();
        break;
      case "toggle-minimap":
        minimapOpen = !minimapOpen;
        render();
        break;
      case "toggle-help":
        controlsHelpDialog.showModal();
        break;
      case "close-help":
        controlsHelpDialog.close();
        break;
      case "cancel-end-phase":
        phaseConfirmDialog.close();
        phaseButton.focus();
        break;
      case "confirm-end-phase":
        phaseConfirmDialog.close();
        void resolveEnemyPhase();
        break;
      case "close-info":
        infoDialog.close();
        break;
      case "open-world-map":
        openWorldMap();
        break;
      case "open-game-menu":
        openGameMenu("title");
        break;
      case "choose-campaign-route": {
        const splitId = button.dataset.routeSplit;
        const routeId = button.dataset.routeId;
        if (
          (splitId === "ember-caverns" || splitId === "fallen-citadel") &&
          (routeId === "hidden-trail" ||
            routeId === "main-pass" ||
            routeId === "forgotten-stair" ||
            routeId === "front-gate")
        ) {
          guildState = chooseGuildCampaignRoute(guildState, splitId, routeId);
          persistGuild();
          renderWorldMap();
        }
        break;
      }
      case "close-world-map":
        setActivePage(worldMapReturnPage);
        worldMapReturnPage = null;
        if (activePage === null) canvas.focus({ preventScroll: true });
        break;
      case "close-campaign-detail":
        setActivePage("world-map");
        break;
      case "open-campaign-node": {
        const nodeId = button.dataset.nodeId;
        if (nodeId) openCampaignNode(nodeId);
        break;
      }
      case "open-side-mission": {
        const sideId = button.dataset.sideId;
        if (sideId) openSideMission(sideId);
        break;
      }
      case "start-side-mission": {
        const sideId = button.dataset.sideId;
        if (sideId) {
          chapterSelect.value = sideId;
          setActivePage(null);
          void loadSelectedChapter();
        }
        break;
      }
      case "start-campaign-node": {
        const nodeId = button.dataset.nodeId;
        const node = nodeId ? FULL_CAMPAIGN_NODES.find((candidate) => candidate.id === nodeId) : undefined;
        if (node) {
          chapterSelect.value = node.chapterId;
          setActivePage(null);
          void loadSelectedChapter();
        }
        break;
      }
      case "open-guild":
        openGuildHall();
        break;
      case "close-guild":
        setActivePage(null);
        if (isCityLocationId(guildState.currentLocationId)) openWorldMap();
        else render();
        break;
      case "guard": {
        const unit = selectedPlayer();
        if (!unit) {
          return;
        }
        try {
          void commit(guardPlayer(state, activeMap, unit.id));
        } catch (error: unknown) {
          reportError(error);
        }
        break;
      }
      case "begin-attack":
        beginTargeting("attack");
        break;
      case "wait": {
        const unit = selectedPlayer();
        if (!unit) {
          return;
        }
        try {
          void commit(waitPlayer(state, activeMap, unit.id));
        } catch (error: unknown) {
          reportError(error);
        }
        break;
      }
      case "cancel":
        resetTargeting();
        const selected = selectedPlayer();
        mode = selected &&
          getReachablePlayerTiles(state, activeMap, selected.id).length > 0
          ? "move"
          : "inspect";
        message = "Targeting cancelled. Select a blue tile to move or a red enemy to attack.";
        render();
        break;
      case "confirm-target":
        confirmTarget();
        break;
      case "retry":
        state = createGuildBattleState(activeMap);
        enemyThreatVisible = false;
        selectedEnemyId = null;
        selectedUnitId = null;
        selectedTargetId = null;
        selectedSkillId = null;
        selectedItemId = null;
        retreated = false;
        message = "Battle restarted without a retry penalty.";
        render();
        queueSave(state);
        if (state.phase === "enemy") {
          void resolveEnemyPhase(false);
        }
        break;
      case "retreat":
        void retreat();
        break;
      case "new-battle":
        void startNewBattle();
        break;
      case "choose-chapter":
        outcomeDialog.close();
        openGameMenu("modes");
        break;
      case "end-phase":
        if (state.phase !== "player" || resolvingPhase || retreated) {
          return;
        }
        {
          const stillUnacted = state.players.filter((player) =>
            player.hp > 0 &&
            !player.defeated &&
            player.fallCountdown === null &&
            !player.turnEnded,
          ).length;
          if (stillUnacted > 0) {
            phaseConfirmCopy.textContent = stillUnacted === 1
              ? "1 unit hasn't acted. End phase?"
              : `${stillUnacted} units haven't acted. End phase?`;
            phaseConfirmDialog.showModal();
          } else {
            void resolveEnemyPhase();
          }
        }
        break;
    }
  });

  infoDialog.addEventListener("click", (event) => {
    if (event.target === infoDialog) {
      infoDialog.close();
    }
  });
  root.addEventListener("change", (event) => {
    const target = event.target;
    if (
      target instanceof HTMLSelectElement &&
      (target.name === "race" || target.name === "class")
    ) {
      const form = target.closest<HTMLFormElement>("[data-character-creation]");
      if (form) {
        updateCharacterPreview(form);
      }
      return;
    }
    if (target instanceof HTMLSelectElement && target.matches("[data-copy-source]")) {
      const slot = SAVE_SLOT_IDS.find((candidate) => candidate === target.value);
      if (slot) {
        copySourceSaveSlot = slot;
        renderGameMenu("saves");
      }
      return;
    }
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    if (target.matches("[data-setting-motion]")) {
      reducedInterfaceMotion = target.checked;
      appShell.classList.toggle("app-shell--reduced-motion", reducedInterfaceMotion);
    } else if (target.matches("[data-setting-large-ui]")) {
      largeInterface = target.checked;
      appShell.classList.toggle("app-shell--large-ui", largeInterface);
    }
  });
  infoContent.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const tab = event.target.closest<HTMLButtonElement>("[data-sheet-tab]");
    if (!tab) return;
    const selectedTab = tab.dataset.sheetTab;
    infoContent.querySelectorAll<HTMLButtonElement>("[data-sheet-tab]").forEach((button) => {
      const selected = button === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    infoContent.querySelectorAll<HTMLElement>("[data-sheet-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.sheetPanel !== selectedTab;
    });
  });

  guildPageView.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const button = target.closest<HTMLButtonElement>("button");
    if (!button) return;
    const selectedUnit = button.dataset.guildSelectUnit;
    if (selectedUnit) {
      const rosterScrollTop = guildContent.querySelector<HTMLElement>(".guild-roster-list")?.scrollTop ?? 0;
      selectedGuildUnitId = selectedUnit;
      renderGuildHall();
      const rosterList = guildContent.querySelector<HTMLElement>(".guild-roster-list");
      if (rosterList) rosterList.scrollTop = rosterScrollTop;
      Array.from(guildContent.querySelectorAll<HTMLButtonElement>("[data-guild-select-unit]"))
        .find((option) => option.dataset.guildSelectUnit === selectedUnit)
        ?.focus();
      return;
    }
    const section = button.dataset.guildSection;
    if (section === "roster" || section === "inventory" || section === "crafting" || section === "dispatch") {
      guildHallSection = section;
      renderGuildHall();
      guildContent.querySelector<HTMLButtonElement>(`[data-guild-section="${section}"]`)?.focus();
      return;
    }
    const action = button.dataset.guildAction;
    if (!action) return;
    if (action === "squad") {
      const unitId = button.dataset.unitId;
      if (unitId) guildState = setSquadMember(guildState, unitId);
    } else if (action === "camp-support") {
      const unitId = button.dataset.unitId;
      if (unitId) guildState = setGuildCampSupportMember(guildState, unitId);
    } else if (action === "remove-member") {
      const unitId = button.dataset.unitId;
      if (unitId) guildState = removeGuildMember(guildState, unitId);
    } else if (action === "supply-transfer") {
      const itemId = button.dataset.itemId;
      const direction = button.dataset.transferDirection;
      if (itemId && (direction === "to-party" || direction === "to-storage")) {
        guildState = transferGuildSupply(guildState, itemId, 1, direction);
      }
    } else if (action === "promote") {
      const unitId = button.dataset.unitId;
      const card = button.closest<HTMLElement>("[data-guild-unit-details]");
      const path = card?.querySelector<HTMLSelectElement>("[data-promotion-path]")?.value;
      const element = card?.querySelector<HTMLSelectElement>("[data-promotion-element]")?.value;
      if (!unitId || !isPromotionPath(path)) {
        throw new Error("The selected promotion path is invalid.");
      }
      if (element !== undefined && !isPromotionElement(element)) {
        throw new Error("The selected promotion element is invalid.");
      }
      guildState = promoteGuildUnit(guildState, unitId, path, element);
    } else if (action === "recover-wounded") {
      const unitId = button.dataset.unitId;
      if (unitId) guildState = recoverWoundedGuildUnit(guildState, unitId);
    } else if (action === "equip") {
      const unitId = button.dataset.unitId;
      const equipmentId = button.dataset.equipmentId;
      if (unitId && equipmentId) guildState = equipGuildItem(guildState, unitId, equipmentId);
    } else if (action === "buy-potion") {
      guildState = buyGuildItem(
        guildState,
        "potion",
        activeGuildRegion,
      );
    } else if (action === "buy-consumable") {
      const itemId = button.dataset.itemId;
      if (
        itemId === "phoenix_down" ||
        itemId === "hi_potion" ||
        itemId === "hi_ether" ||
        itemId === "remedy" ||
        itemId === "calming_incense"
      ) {
        guildState = buyGuildItem(guildState, itemId, activeGuildRegion);
      }
    } else if (action === "buy-material") {
      const materialId = button.dataset.materialId;
      if (materialId) {
        guildState = buyGuildMaterial(
          guildState,
          materialId,
          activeGuildRegion,
        );
      }
    } else if (action === "buy-equipment") {
      const equipmentId = button.dataset.equipmentId;
      if (equipmentId) {
        guildState = buyGuildEquipment(
          guildState,
          equipmentId,
          activeGuildRegion,
        );
      }
    } else if (action === "buy-settlement-deal") {
      guildState = buyGuildSettlementDeal(
        guildState,
        activeGuildRegion,
      );
    } else if (action === "craft-potion") {
      guildState = craftGuildPotion(guildState);
    } else if (action === "craft-consumable") {
      const itemId = button.dataset.itemId;
      if (
        itemId === "hi_potion" ||
        itemId === "hi_ether" ||
        itemId === "remedy" ||
        itemId === "calming_incense"
      ) {
        guildState = craftGuildConsumable(guildState, itemId);
      }
    } else if (action === "craft-equipment") {
      const equipmentId = button.dataset.equipmentId;
      if (equipmentId) guildState = craftGuildEquipment(guildState, equipmentId);
    } else if (action === "sell-material") {
      const materialId = button.dataset.materialId;
      if (materialId) guildState = sellGuildMaterial(guildState, materialId);
    } else if (action === "sell-curio") {
      guildState = sellGuildCurios(guildState);
    } else if (action === "open-curio") {
      guildState = openGuildCurios(guildState, 1, activeGuildRegion);
    } else if (action === "accept-quest") {
      const offerId = button.dataset.questOfferId;
      const status = guildContent.querySelector<HTMLElement>("[data-quest-status]");
      const unitIds = Array.from(
        guildContent.querySelectorAll<HTMLInputElement>("[data-dispatch-unit]:checked"),
        (input) => input.value,
      );
      if (!offerId || unitIds.length === 0) {
        if (status) status.textContent = "Select idle units in the dispatch crew list before accepting a quest.";
        return;
      }
      const previousGuildState = guildState;
      guildState = acceptGuildQuest(guildState, offerId, unitIds);
      if (guildState === previousGuildState) {
        if (status) {
          status.textContent = "This crew cannot accept the quest. Check its level, subclass, availability, and dispatch-slot requirements.";
        }
        return;
      }
    } else if (action === "dispatch") {
      const controls = button.closest<HTMLElement>(".guild-dispatch-unit");
      const unitIds = Array.from(
        controls?.querySelectorAll<HTMLInputElement>("[data-dispatch-unit]:checked") ?? [],
        (input) => input.value,
      );
      const dispatchType = controls?.querySelector<HTMLSelectElement>("[data-dispatch-type]")?.value;
      const selectedDuration = Number(
        controls?.querySelector<HTMLSelectElement>("[data-dispatch-duration]")?.value,
      );
      const status = controls?.querySelector<HTMLElement>("[data-dispatch-selection-status]");
      const targetTags = Array.from(
        controls?.querySelectorAll<HTMLInputElement>("[data-research-tag]:checked") ?? [],
        (input) => input.value,
      );
      if (
        unitIds.length >= 1 &&
        unitIds.length <= 3 &&
        (
          dispatchType === "mining" ||
          dispatchType === "hunting" ||
          dispatchType === "foraging" ||
          dispatchType === "fishing" ||
          dispatchType === "training" ||
          dispatchType === "trade" ||
          dispatchType === "diplomacy" ||
          dispatchType === "performance" ||
          dispatchType === "gambling" ||
          dispatchType === "recon" ||
          dispatchType === "research" ||
          dispatchType === "appraisal"
        )
      ) {
        const selectedSubclasses = unitIds.map((id) =>
          guildState.roster.find((unit) => unit.id === id)?.subclass.toLowerCase(),
        );
        if (
          dispatchType === "research" &&
          targetTags.length !== (selectedDuration === 3 ? 2 : 1) +
            Number(selectedSubclasses.includes("scholar"))
        ) {
          if (status) {
            status.textContent = `Select ${(selectedDuration === 3 ? 2 : 1) + Number(selectedSubclasses.includes("scholar"))} Codex tag${targetTags.length === 1 ? "" : "s"} for this Research crew.`;
          }
          return;
        }
        const previousGuildState = guildState;
        const duration = dispatchType === "training" ? 1
          : dispatchType === "trade" ? 2
            : dispatchType === "diplomacy" ? 3
              : dispatchType === "appraisal" ? 2
                : selectedDuration;
        guildState = startGuildDispatch(
          guildState,
          unitIds,
          dispatchType,
          duration,
          activeGuildRegion,
          targetTags,
        );
        if (guildState === previousGuildState) {
          if (status) status.textContent = "The selected crew does not meet this dispatch's requirements.";
          return;
        }
      }
    }
    persistGuild();
    renderGuildHall();
  });

  window.addEventListener("resize", () => {
    if (activePage === "guild") requestAnimationFrame(revealSelectedGuildRosterOption);
  });

  guildPageView.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.matches("[data-guild-roster-search-input]")) {
      return;
    }
    guildRosterSearch = target.value;
    applyGuildRosterFilter();
  });

  guildPageView.addEventListener("change", (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.matches("[data-dispatch-unit]")) {
      const controls = target.closest<HTMLElement>(".guild-dispatch-unit");
      const selectedCount = controls?.querySelectorAll("[data-dispatch-unit]:checked").length ?? 0;
      const sendButton = controls?.querySelector<HTMLButtonElement>('[data-guild-action="dispatch"]');
      const status = controls?.querySelector<HTMLElement>("[data-dispatch-selection-status]");
      if (!sendButton || !status) return;
      const hasSlot = guildState.dispatches.length < getGuildRank(guildState.reputation).dispatchSlots;
      sendButton.disabled = !hasSlot || selectedCount < 1 || selectedCount > 3;
      status.textContent = !hasSlot
        ? "All dispatch slots are in use."
        : selectedCount > 3
          ? "Choose no more than 3 units."
          : selectedCount === 0
            ? "Select 1–3 units to enable dispatch."
            : `${selectedCount} unit${selectedCount === 1 ? "" : "s"} selected.`;
      return;
    }
    if (!(target instanceof HTMLSelectElement) || !target.matches("[data-dispatch-type]")) {
      return;
    }
    const durationSelect = target
      .closest<HTMLElement>(".guild-dispatch-unit")
      ?.querySelector<HTMLSelectElement>("[data-dispatch-duration]");
    if (!durationSelect) return;
    const controls = target.closest<HTMLElement>(".guild-dispatch-unit");
    const researchTargets = controls?.querySelector<HTMLElement>("[data-research-targets]");
    if (researchTargets) researchTargets.hidden = target.value !== "research";
    controls?.querySelectorAll<HTMLInputElement>("[data-research-tag]").forEach((input) => {
      input.checked = false;
    });
    const fixedDuration: Record<string, string> = {
      training: "1",
      trade: "2",
      diplomacy: "3",
      appraisal: "2",
    };
    durationSelect.disabled = Object.hasOwn(fixedDuration, target.value);
    if (fixedDuration[target.value]) durationSelect.value = fixedDuration[target.value];
    for (const option of Array.from(durationSelect.options)) {
      const duration = Number(option.value);
      const valid = target.value === "research"
        ? duration === 2 || (duration === 3 && getGuildRank(guildState.reputation).rank >= 2)
        : target.value === "gambling"
          ? duration === 2 || (duration === 3 && getGuildRank(guildState.reputation).rank >= 2)
          : target.value === "performance" || target.value === "recon"
            ? duration <= 2
            : true;
      option.disabled = !valid;
    }
    if (target.value === "research") durationSelect.value = "2";
  });

  requireElement<HTMLButtonElement>('[data-camera="out"]').addEventListener("click", () => view.zoom(-1));
  requireElement<HTMLButtonElement>('[data-camera="in"]').addEventListener("click", () => view.zoom(1));
  requireElement<HTMLButtonElement>('[data-camera="reset"]').addEventListener("click", () => view.resetCamera());
  centerCameraButton.addEventListener("click", () => {
    const player = selectedPlayer();
    if (player) {
      view.centerOn(player.position);
      canvas.focus({ preventScroll: true });
    }
  });
  canvas.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() !== "c") {
      return;
    }
    const player = selectedPlayer();
    if (player) {
      view.centerOn(player.position);
      event.preventDefault();
    }
  });

  render();
  openGameMenu("title");
  void view.start().then(() => {
    mapStatus.textContent = "Map artwork loaded.";
  }).catch((error: unknown) => {
    const detail = error instanceof Error ? error.message : String(error);
    mapStatus.textContent = `Map artwork failed: ${detail}`;
    mapStatus.classList.add("map-status--error");
  });
  void listSaveSlots().then((summaries) => {
    saveSlotSummaries = summaries;
    const activeSummary = summaries.find((summary) => summary.id === activeSaveSlot);
    const savedGuild = activeSummary?.guild ?? null;
    const saved = activeSummary?.battle ?? null;
    hasExistingCampaign = Boolean(savedGuild || saved);
    if (savedGuild) guildState = savedGuild;
    selectedWorldLocationId = guildState.currentLocationId;
    if (saved) {
      state = saved.state;
      const savedMap = chapterById.get(state.chapterId);
      if (!savedMap) {
        throw new Error(`The autosave references unknown chapter "${state.chapterId}".`);
      }
      activeMap = savedMap;
      view.setMap(activeMap);
      message = `Battle restored from autosave (${new Date(saved.savedAt).toLocaleString()}).`;
      saveStatus.textContent = `Restored · ${new Date(saved.savedAt).toLocaleString()}`;
    } else {
      activeMap = chapterOne;
      state = createGuildBattleState(activeMap);
      view.setMap(activeMap);
      saveStatus.textContent = savedGuild ? "Guild loaded · no battle autosave" : "No campaign in this save slot.";
    }
    chapterSelect.value = activeMap.id;
    render();
    if (!saved) {
      if (savedGuild) queueSave(state);
    }
    saveDataReady = true;
    renderGameMenu("title");
  }).catch((error: unknown) => {
    const detail = error instanceof Error ? error.message : String(error);
    saveStatus.textContent = `Unable to load battle save: ${detail}`;
    message = `Battle save could not be loaded: ${detail}`;
    console.error("Wardfire battle save could not be loaded.", error);
    render();
    saveDataReady = true;
    renderGameMenu("title");
  });
}
