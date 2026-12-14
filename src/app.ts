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
} from "./engine/combat";
import { parseChapterMap, type ChapterMap, type GridPosition, type PlayerUnit, type TerrainCode } from "./engine/map";
import {
  buyGuildItem,
  buyGuildEquipment,
  buyGuildMaterial,
  buyGuildSettlementDeal,
  acceptGuildQuest,
  CODEX_TAGS,
  canEquipGuildEquipment,
  CONSUMABLE_RECIPES,
  craftGuildConsumable,
  craftGuildEquipment,
  craftGuildPotion,
  createGuildState,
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
  hasGuildSettlementBonusStock,
  openGuildCurios,
  promoteGuildUnit,
  LIMITED_MATERIAL_SHOP_STOCK,
  LIMITED_CONSUMABLE_SHOP_STOCK,
  MATERIAL_SHOP_STOCK,
  isGuildRareConsumableShopOpen,
  recoverWoundedGuildUnit,
  sellGuildMaterial,
  sellGuildCurios,
  setSquadMember,
  setGuildQuestRegion,
  startGuildDispatch,
  type GuildBattleRewards,
  type GuildUnit,
} from "./engine/guild";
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
  activatePlayerUnit,
  basicAttack,
  createSliceBattleState,
  finishEnemyPhase,
  getEnemyTurnOrder,
  getEnemyThreatTiles,
  getEffectiveSpeed,
  getFogTiles,
  getPendingChargeTiles,
  getVisibleEnemies,
  getBattleInventory,
  getPlayerAttackTargets,
  getPlayerItemCleansableStatuses,
  getPlayerItemTargets,
  getPlayerSkills,
  getPlayerSkillTargets,
  getReachablePlayerTiles,
  guardPlayer,
  movePlayer,
  previewPlayerAttack,
  previewPlayerSkill,
  prepareEnemyPhase,
  resolveEnemyTurn,
  setPlayerFacing,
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
  loadBattle,
  loadGuild,
  saveBattleAndGuild,
  saveBattle,
  saveGuild,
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
const PLAYER_MOVE_STEP_MS = 140;
const PLAYER_ACTION_DELAY_MS = 300;
const PHASE_START_DELAY_MS = 500;
const ENEMY_MOVE_STEP_MS = 220;
const ENEMY_ACTION_DELAY_MS = 400;

const TERRAIN_NAMES: Record<TerrainCode, string> = {
  ".": "Plain",
  F: "Forest",
  R: "Rough",
  f: "Fort",
  "#": "Wall",
  P: "Deployment",
};

function isTerrainCode(value: string): value is TerrainCode {
  return Object.hasOwn(TERRAIN_NAMES, value);
}

export function mountApp(root: HTMLElement): void {
  let activeMap = chapterOne;
  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div>
          <a class="wordmark" href="/" aria-label="Wardfire home">WARDFIRE</a>
          <span class="prototype-tag">PROTOTYPE · M6</span>
        </div>
        <div class="chapter-heading">
          <p class="eyebrow" data-chapter-number>CHAPTER 01</p>
          <h1 data-chapter-title>${chapterOne.title}</h1>
          <label class="chapter-picker">Standalone battle
            <select data-chapter-select aria-label="Choose a standalone battle">
              <option value="ch01">Chapter 1 · A Quiet Road</option>
              <option value="ch02">Chapter 2 · Wolves at Hollow Brook</option>
              <option value="ch03">Chapter 3 · The Blighted Grove</option>
              <option value="ch04">Chapter 4 · Poacher's Camp</option>
              <option value="ch05">Chapter 5 · Queen of the Gale</option>
              <option value="ch06">Chapter 6 · Roots in the Dark</option>
              <option value="ch07">Chapter 7 · The Thornheart</option>
              <option value="ch08">Chapter 8 · The Elder Treant</option>
              <option value="m3-mechanics-lab">M3 Mechanics Lab · test-only loadout</option>
            </select>
          </label>
          <button type="button" class="chapter-load-button" data-action="load-chapter">Load / Resume</button>
        </div>
        <div class="topbar-status">
          <button type="button" class="world-map-button" data-action="open-world-map">ACT I · WORLD MAP</button>
          <button type="button" class="guild-open-button" data-action="open-guild"><span class="status-dot"></span> GUILD HALL</button>
        </div>
      </header>

      <section class="battle-heading" aria-label="Battle overview">
        <div>
          <p class="eyebrow" data-region>WHISPERING FOREST</p>
          <h2 data-objective-title>Rout all enemies</h2>
          <p class="objective-note" data-objective-note></p>
          <p class="phase-help">The Enemy Phase starts automatically after every active ally finishes.</p>
        </div>
        <div class="turn-controls">
          <span data-turn-label class="turn-label turn-label--player">TURN 1 · PLAYER PHASE</span>
          <button type="button" class="phase-button" data-action="end-phase">
            End Phase Early
          </button>
        </div>
      </section>

      <section class="battle-layout" aria-label="Battle">
        <aside class="panel roster-panel">
          <div class="panel-title">
            <div>
              <p class="eyebrow">YOUR PARTY</p>
              <h2>Traveling guild</h2>
            </div>
            <span class="count-pill">${chapterOne.playerUnits.length}</span>
          </div>
          <ul class="unit-list" data-unit-list></ul>
          <section class="unit-detail" data-unit-detail aria-live="polite"></section>
          <div class="action-menu" data-action-menu>
            <button type="button" data-action="guard" disabled>Guard</button>
            <button type="button" data-action="wait" disabled>Wait / Finish Unit</button>
            <button type="button" data-action="undo-movement" disabled>Undo Move</button>
            <button type="button" data-action="cancel" disabled>Cancel Targeting</button>
          </div>
          <section class="battle-message" data-battle-message role="status" aria-live="polite">
            Loading battle save…
          </section>
        </aside>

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
              <button type="button" data-camera="reset" aria-label="Reset map view">Reset</button>
            </div>
            <div class="map-tools" aria-label="Map inspection tools">
              <button type="button" data-action="enemy-threat" aria-pressed="false">Enemy Threat</button>
              <button type="button" data-action="inspect-map" aria-pressed="false">Inspect Map</button>
            </div>
          </div>
          <div class="canvas-viewport">
            <canvas
              data-battle-map
              tabindex="0"
              role="img"
              aria-label="Interactive tactical map. Select a unit, choose an action, then select a highlighted tile or target. Drag to pan; use the mouse wheel to zoom."
            ></canvas>
            <div class="map-compass" aria-hidden="true"><span>N</span><i></i></div>
          </div>
          <div class="map-footer">
            <span data-map-status role="status" aria-live="polite">Loading map artwork…</span>
            <span>Click to act <b>·</b> Right-click to inspect <b>·</b> Drag / wheel to pan / zoom</span>
          </div>
        </section>

        <aside class="panel field-panel">
          <div class="panel-title">
            <div>
              <p class="eyebrow">HOSTILES</p>
              <h2>On the trail</h2>
            </div>
            <span class="count-pill count-pill--enemy" data-enemy-count>${chapterOne.enemies.length}</span>
          </div>
          <ul class="enemy-list" data-enemy-list></ul>
          <section class="forecast-panel" data-forecast aria-live="polite"></section>
          <section class="inventory-panel" data-inventory></section>
          <div class="legend">
            <p class="eyebrow">TERRAIN</p>
            <ul>
              <li><span class="terrain-swatch terrain-swatch--plain"></span>Plain</li>
              <li><span class="terrain-swatch terrain-swatch--forest"></span>Forest</li>
              <li><span class="terrain-swatch terrain-swatch--rough"></span>Rough</li>
              <li><span class="terrain-swatch terrain-swatch--fort"></span>Fort</li>
              <li><span class="terrain-swatch terrain-swatch--wall"></span>Wall</li>
              <li><span class="terrain-swatch terrain-swatch--deploy"></span>Deployment</li>
              <li><span class="terrain-swatch terrain-swatch--fog"></span>Fog</li>
              <li><span class="terrain-swatch terrain-swatch--charge"></span>Charge</li>
              <li><span class="terrain-swatch terrain-swatch--goal"></span>Seize goal</li>
            </ul>
          </div>
        </aside>
      </section>

      <section class="battle-log-panel" aria-label="Battle log">
        <div>
          <p class="eyebrow">BATTLE LOG</p>
          <p class="battle-log-note" data-save-status role="status" aria-live="polite">
            Autosave initializing…
          </p>
        </div>
        <div class="battle-log-content">
          <p class="battle-log-latest" data-battle-log-latest aria-live="polite"></p>
          <button type="button" data-action="toggle-log" aria-expanded="false">Show history</button>
          <ol data-battle-log aria-live="polite" hidden></ol>
        </div>
      </section>

      <dialog class="outcome-dialog" data-outcome-dialog aria-labelledby="outcome-title"></dialog>
      <dialog class="guild-dialog" data-guild-dialog aria-labelledby="guild-title">
        <button type="button" class="guild-dialog__close" data-action="close-guild" aria-label="Close Guild Hall">×</button>
        <div data-guild-content></div>
      </dialog>
      <dialog class="world-map-dialog" data-world-map-dialog aria-labelledby="world-map-title">
        <button type="button" class="world-map-dialog__close" data-action="close-world-map" aria-label="Close world map">×</button>
        <div data-world-map-content></div>
      </dialog>
      <dialog class="info-dialog" data-info-dialog aria-labelledby="info-dialog-title">
        <button type="button" class="info-dialog__close" data-action="close-info" aria-label="Close details">×</button>
        <div data-info-content></div>
      </dialog>
      <footer class="page-footer">
        <span>WARDFIRE · STANDALONE BATTLE PROTOTYPE</span>
        <span>M6 · CAMPAIGN WORLD MAP PROTOTYPE</span>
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
  const turnLabel = requireElement<HTMLElement>("[data-turn-label]");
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
  const phaseHelp = requireElement<HTMLElement>(".phase-help");
  const unitList = requireElement<HTMLElement>("[data-unit-list]");
  const unitDetail = requireElement<HTMLElement>("[data-unit-detail]");
  const battleMessage = requireElement<HTMLElement>("[data-battle-message]");
  const enemyList = requireElement<HTMLElement>("[data-enemy-list]");
  const enemyCount = requireElement<HTMLElement>("[data-enemy-count]");
  const forecastPanel = requireElement<HTMLElement>("[data-forecast]");
  const inventoryPanel = requireElement<HTMLElement>("[data-inventory]");
  const battleLog = requireElement<HTMLOListElement>("[data-battle-log]");
  const latestLogEntry = requireElement<HTMLElement>("[data-battle-log-latest]");
  const saveStatus = requireElement<HTMLElement>("[data-save-status]");
  const outcomeDialog = requireElement<HTMLDialogElement>("[data-outcome-dialog]");
  const infoDialog = requireElement<HTMLDialogElement>("[data-info-dialog]");
  const infoContent = requireElement<HTMLElement>("[data-info-content]");
  const guildDialog = requireElement<HTMLDialogElement>("[data-guild-dialog]");
  const guildContent = requireElement<HTMLElement>("[data-guild-content]");
  const worldMapDialog = requireElement<HTMLDialogElement>("[data-world-map-dialog]");
  const worldMapContent = requireElement<HTMLElement>("[data-world-map-content]");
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

  function guildBattleMap(map: ChapterMap): ChapterMap {
    if (map.id === "m3-mechanics-lab") return map;
    const selected = new Set(guildState.squadIds);
    const rosterById = new Map(guildState.roster.map((unit) => [unit.id, unit]));
    const playerUnits: PlayerUnit[] = map.playerUnits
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
      inventory: guildState.inventory,
      gold: guildState.gold,
      morale: guildState.morale,
      reconRegion,
      experienceByUnit: Object.fromEntries(
        guildState.roster.map((unit) => [unit.id, unit.experience]),
      ),
    });
  }

  let state = createGuildBattleState(activeMap);
  let selectedUnitId: string | null = null;
  let selectedTargetId: string | null = null;
  let selectedSkillId: string | null = null;
  let selectedItemId: string | null = null;
  let selectedRemedyStatuses: StatusType[] = [];
  let mode: InteractionMode = "inspect";
  let message = "Select a unit. Blue tiles show movement; red enemies are attack targets.";
  let resolvingPhase = false;
  let interactionLocked = false;
  let retreated = false;
  let enemyThreatVisible = false;
  let inspectionMode = false;
  let battleLogExpanded = false;
  let saveQueue = Promise.resolve();

  let view = new BattleMapView(
    canvas,
    activeMap,
    handleTileClick,
    inspectTileAtPosition,
    (zoom: ZoomLevel) => {
      zoomLevel.textContent = `${zoom}×`;
    },
  );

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
    guildSaveQueue = guildSaveQueue
      .then(() => saveGuild(guildState))
      .catch((error: unknown) => {
        const detail = error instanceof Error ? error.message : String(error);
        saveStatus.textContent = `Guild save failed: ${detail}`;
        console.error("Wardfire guild save failed.", error);
      });
  }

  function persistBattleAndGuild(snapshot: SliceBattleState): void {
    guildSaveQueue = guildSaveQueue
      .then(async () => {
        await saveQueue;
        await saveBattleAndGuild(snapshot, guildState);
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

  function openGuildHall(): void {
    if (outcomeDialog.open) outcomeDialog.close();
    const updatedGuild = setGuildQuestRegion(
      guildState,
      activeMap.region ?? "whispering-forest",
    );
    if (updatedGuild !== guildState) {
      guildState = updatedGuild;
      persistGuild();
    }
    renderGuildHall();
    if (!guildDialog.open) guildDialog.showModal();
  }

  function renderWorldMap(): void {
    const progress = getFullCampaignProgress(guildState.clearedCampaignNodeIds);
    const nodeRows = FULL_CAMPAIGN_NODES.map((node) => {
      const cleared = guildState.clearedCampaignNodeIds.some((nodeId) => nodeId === node.id);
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
      return `
        <article class="world-node ${cleared ? "world-node--cleared" : unlocked ? "world-node--current" : "world-node--locked"}">
          <span class="world-node__number">${node.chapterNumber}</span>
          <div>
            <p class="eyebrow">${cleared ? "CLEARED" : unlocked ? "AVAILABLE" : "LOCKED"}</p>
            <h3>${escapeHtml(node.title)}</h3>
            <p>Lv ${node.level} · ${escapeHtml(node.objective)}</p>
          </div>
          <button type="button" data-action="open-campaign-node" data-node-id="${node.id}" ${!unlocked ? "disabled" : ""}>
            ${cleared ? "Replay" : "Open"}
          </button>
        </article>`;
    }).join("");
    const sideRows = SIDE_MISSION_NODES.map((side) => {
      const unlocked = guildState.clearedCampaignNodeIds.some((id) => id === side.unlocksAfter);
      return `
        <article class="world-node ${unlocked ? "world-node--current" : "world-node--locked"}">
          <span class="world-node__number">S</span>
          <div>
            <p class="eyebrow">${unlocked ? "SIDE MISSION" : "LOCKED"}</p>
            <h3>${escapeHtml(side.title)}</h3>
            <p>Lv ${side.level} · ${escapeHtml(side.reward)}</p>
          </div>
          <button type="button" data-action="open-side-mission" data-side-id="${side.id}" ${!unlocked ? "disabled" : ""}>Open</button>
        </article>`;
    }).join("");
    const routeRows = ROUTE_SPLITS.map((split) => {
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
    }).join("");
    worldMapContent.innerHTML = `
      <p class="eyebrow">WARDfire CAMPAIGN</p>
      <h2 id="world-map-title">Full Campaign World Map</h2>
      <p>Campaign progress: ${progress.cleared}/${progress.total} · ${progress.percent}%</p>
      <div class="world-node-list">${nodeRows}</div>
      <p class="eyebrow" style="margin-top:18px">SIDE MISSIONS</p>
      <div class="world-node-list">${sideRows}</div>
      ${routeRows}`;
  }

  function openWorldMap(): void {
    if (outcomeDialog.open) outcomeDialog.close();
    renderWorldMap();
    if (!worldMapDialog.open) worldMapDialog.showModal();
  }

  function openCampaignNode(nodeId: string): void {
    const node = FULL_CAMPAIGN_NODES.find((candidate) => candidate.id === nodeId);
    if (!node) return;
    if (worldMapDialog.open) worldMapDialog.close();
    infoContent.innerHTML = `
      <p class="eyebrow">CHAPTER ${String(node.chapterNumber).padStart(2, "0")} · OPENING SCENE</p>
      <h2 id="info-dialog-title">${escapeHtml(node.title)}</h2>
      <p>${escapeHtml(node.openingScene)}</p>
      <button type="button" data-action="start-campaign-node" data-node-id="${node.id}">Prepare for battle</button>`;
    if (!infoDialog.open) infoDialog.showModal();
  }

  function openSideMission(sideId: string): void {
    const side = SIDE_MISSION_NODES.find((candidate) => candidate.id === sideId);
    if (!side) return;
    if (worldMapDialog.open) worldMapDialog.close();
    infoContent.innerHTML = `
      <p class="eyebrow">SIDE MISSION · ${escapeHtml(side.region.replace("-", " ").toUpperCase())}</p>
      <h2 id="info-dialog-title">${escapeHtml(side.title)}</h2>
      <p>${escapeHtml(side.objective)} · Reward: ${escapeHtml(side.reward)}</p>
      <button type="button" data-action="start-side-mission" data-side-id="${side.id}">Prepare for battle</button>`;
    if (!infoDialog.open) infoDialog.showModal();
  }

  function renderGuildHall(): void {
    const rank = getGuildRank(guildState.reputation);
    const currentGuildRegion = activeMap.region ?? "whispering-forest";
    const rareConsumablesAvailable = isGuildRareConsumableShopOpen(currentGuildRegion);
    const settlementStanding = getGuildSettlementStanding(
      guildState.settlementFavors[currentGuildRegion],
    );
    const settlementDiscount = getGuildShopDiscountPercent(guildState, currentGuildRegion);
    const settlementDeal = getGuildSettlementDeal(guildState, currentGuildRegion);
    const hasBonusStock = hasGuildSettlementBonusStock(guildState, currentGuildRegion);
    const consumableInventory = [
      { id: "potion", name: "Potion" },
      ...LIMITED_CONSUMABLE_SHOP_STOCK,
    ].map(({ id, name }) =>
      `${escapeHtml(name)}: <b>${guildState.inventory[id] ?? 0}</b>`,
    ).join(" · ");
    const hasCaregiver = guildState.roster.some((unit) =>
      unit.state !== "on-dispatch" &&
      ["maid", "butler"].includes(unit.subclass.toLowerCase()),
    );
    const recoveryAvailable = guildState.completedBattles > guildState.lastWoundedRecoveryBattle;
    const rosterRows = guildState.roster.map((unit) => {
      const selected = guildState.squadIds.includes(unit.id);
      const stateLabel = unit.state === "on-dispatch"
        ? "On dispatch"
        : unit.state === "wounded"
          ? "Wounded"
          : selected ? "Deployed" : "Idle";
      const accessoryCount = unit.equipment.filter((id) =>
        EQUIPMENT.find((item) => item.id === id)?.slot === "accessory",
      ).length;
      const equipmentRows = EQUIPMENT
        .filter((item) => canEquipGuildEquipment(unit, item))
        .map((item) => {
          const equipped = unit.equipment.includes(item.id);
          const accessorySlotsFull = item.slot === "accessory" && accessoryCount >= 3;
          const passive = item.passiveId
            ? `<small class="guild-equipment-passive">Passive: ${escapeHtml(EQUIPMENT_PASSIVE_DESCRIPTIONS[item.passiveId])}</small>`
            : "";
          if (!guildState.ownedEquipment.includes(item.id)) {
            return `<small class="guild-unowned">${escapeHtml(item.name)} · not owned</small>${passive}`;
          }
          return `<button type="button" data-guild-action="equip" data-unit-id="${unit.id}" data-equipment-id="${item.id}"${equipped || accessorySlotsFull ? " disabled" : ""}>${equipped ? "Equipped" : accessorySlotsFull ? "Accessory slots full" : `Equip ${escapeHtml(item.name)}`}</button>${passive}`;
        }).join("");
      const recoveryControl = unit.state === "wounded"
        ? `<button type="button" data-guild-action="recover-wounded" data-unit-id="${escapeHtml(unit.id)}"${!hasCaregiver || !recoveryAvailable ? " disabled" : ""}>${!hasCaregiver ? "Requires Maid / Butler" : recoveryAvailable ? "Recover" : "Used this camp"}</button>`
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
      return `
        <article class="guild-roster-card">
          <div>
            <p class="eyebrow">${escapeHtml(unit.className)} · ${escapeHtml(unit.subclass)}</p>
            <h3>${escapeHtml(unit.name)}</h3>
            <p>Lv ${unit.level} · ${stateLabel}</p>
            <p>Mastery points: ${unit.masteryPoints}</p>
            <p class="guild-equipment">${unit.equipment.length ? unit.equipment.map((id) => escapeHtml(EQUIPMENT.find((item) => item.id === id)?.name ?? id)).join(", ") : "No equipment"}</p>
          </div>
          <div class="guild-card-actions">
            <button type="button" data-guild-action="squad" data-unit-id="${unit.id}"${unit.state === "on-dispatch" || (unit.state === "wounded" && !selected) ? " disabled" : ""}>${selected ? "Remove from squad" : "Add to squad"}</button>
            ${recoveryControl}
            ${promotionControl}
            ${equipmentRows}
          </div>
        </article>`;
    }).join("");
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
        <div class="guild-shop-row guild-quest-row">
          <span><b>${escapeHtml(quest.title)}</b> · ${escapeHtml(quest.tier)} · ${quest.duration} battle${quest.duration === 1 ? "" : "s"} · ${quest.minimumUnits}–${quest.maximumUnits} units · average Lv ${quest.minimumAverageLevel}${quest.requiredSubclass ? ` · requires ${escapeHtml(quest.requiredSubclass)}` : ""}${quest.preferredSubclass ? ` · bonus for ${escapeHtml(quest.preferredSubclass)}` : ""} · expires in ${offer.expiresIn} battle${offer.expiresIn === 1 ? "" : "s"}</span>
          <button type="button" data-guild-action="accept-quest" data-quest-offer-id="${escapeHtml(offer.instanceId)}"${inProgress ? " disabled" : ""}>${inProgress ? "In progress" : "Accept"}</button>
        </div>`;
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
        <div class="guild-shop-row">
          <span>${escapeHtml(equipment.name)}${equipment.rarity ? ` · ${equipment.rarity}` : ""} · ${escapeHtml(requirements)}${blueprintRequirements ? ` + ${escapeHtml(blueprintRequirements)}` : ""} + ${recipe.goldFee} gold${equipment.passiveId ? `<small class="guild-equipment-passive">Passive: ${escapeHtml(EQUIPMENT_PASSIVE_DESCRIPTIONS[equipment.passiveId])}</small>` : ""}</span>
          <button type="button" data-guild-action="craft-equipment" data-equipment-id="${equipment.id}" ${owned || !hasCrafter || !hasMaterials || !hasBlueprints || guildState.gold < recipe.goldFee ? "disabled" : ""}>${actionLabel}</button>
        </div>`;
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
        <div class="guild-shop-row">
          <span>${escapeHtml(item.name)} · ${escapeHtml(requirements)} + ${recipe.goldFee} gold</span>
          <button type="button" data-guild-action="craft-consumable" data-item-id="${recipe.itemId}" ${!hasCrafter || !hasMaterials || guildState.gold < recipe.goldFee ? "disabled" : ""}>${actionLabel}</button>
        </div>`;
    }).join("");
    const idleUnits = guildState.roster.filter((unit) => unit.state === "idle" && !guildState.squadIds.includes(unit.id));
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
    guildContent.innerHTML = `
      <p class="eyebrow">CAMP · ${GUILD_REGIONS[activeMap.region ?? "whispering-forest"].name.toUpperCase()}</p>
      <h2 id="guild-title">Guild Hall</h2>
      <div class="guild-summary">
        <span><b>${guildState.gold}</b> gold</span>
        <span><b>${guildState.reputation}</b> reputation</span>
        <span>Rank <b>${rank.rank}</b> · Squad ${guildState.squadIds.length}/${rank.squadSize}</span>
        <span>${escapeHtml(GUILD_REGIONS[currentGuildRegion].name)} Favors: <b>${guildState.settlementFavors[currentGuildRegion]}</b> · Standing ${settlementStanding}${settlementDiscount ? ` · ${settlementDiscount}% shop discount` : ""}</span>
        <span>Morale <b>${guildState.morale}</b> · ${guildState.morale >= 75 ? "Inspired" : guildState.morale <= 24 ? "Weary" : "Steady"}</span>
      </div>
      <div class="guild-columns">
        <section class="guild-section">
          <p class="eyebrow">ROSTER &amp; SQUAD</p>
          ${rosterRows}
        </section>
        <section class="guild-section guild-side">
          <p class="eyebrow">SHOP</p>
          <div class="guild-shop-row"><span>Potion · ${getGuildShopPrice(guildState, currentGuildRegion, 45)} gold${settlementDiscount ? ` · ${settlementDiscount}% settlement discount` : ""}</span><button type="button" data-guild-action="buy-potion" ${guildState.gold < getGuildShopPrice(guildState, currentGuildRegion, 45) ? "disabled" : ""}>Buy</button></div>
          ${LIMITED_CONSUMABLE_SHOP_STOCK.map(({ id, name, price }) => {
            const stock = guildState.limitedConsumableStock[id] ?? 0;
            const canUseBonusStock = stock === 0 && hasBonusStock && rareConsumablesAvailable;
            const priceAfterDiscount = getGuildShopPrice(guildState, currentGuildRegion, price);
            return `
              <div class="guild-shop-row">
                <span>${escapeHtml(name)} · ${priceAfterDiscount} gold · ${rareConsumablesAvailable ? `${stock} left${canUseBonusStock ? " + 1 settlement slot" : ""}` : "available from Sunken Dungeon onward"}</span>
                <button type="button" data-guild-action="buy-consumable" data-item-id="${id}" ${!rareConsumablesAvailable || (stock < 1 && !canUseBonusStock) || guildState.gold < priceAfterDiscount ? "disabled" : ""}>${!rareConsumablesAvailable ? "Unavailable" : stock < 1 ? canUseBonusStock ? "Buy +1" : "Sold out" : "Buy"}</button>
              </div>`;
          }).join("")}
          <p class="eyebrow guild-spacer">MATERIAL STOCK</p>
          ${MATERIAL_SHOP_STOCK.map((item) => {
            const price = getGuildShopPrice(guildState, currentGuildRegion, item.price);
            return `
            <div class="guild-shop-row">
              <span>${escapeHtml(item.name)} · ${price} gold</span>
              <button type="button" data-guild-action="buy-material" data-material-id="${item.id}" ${guildState.gold < price ? "disabled" : ""}>Buy</button>
            </div>`;
          }).join("")}
          <p class="eyebrow guild-spacer">LIMITED MATERIAL STOCK</p>
          ${LIMITED_MATERIAL_SHOP_STOCK.map((item) => {
            const remaining = guildState.limitedShopStock[item.id];
            const soldOut = remaining === 0;
            const canUseBonusStock = soldOut && hasBonusStock;
            const price = getGuildShopPrice(guildState, currentGuildRegion, item.price);
            return `
            <div class="guild-shop-row">
              <span>${escapeHtml(item.name)} · ${price} gold · ${remaining} left${canUseBonusStock ? " + 1 settlement slot" : ""}</span>
              <button type="button" data-guild-action="buy-material" data-material-id="${item.id}" ${soldOut && !canUseBonusStock || guildState.gold < price ? "disabled" : ""}>${soldOut ? canUseBonusStock ? "Buy +1" : "Sold out" : "Buy"}</button>
            </div>`;
          }).join("")}
          <p class="eyebrow guild-spacer">EQUIPMENT</p>
          ${EQUIPMENT.map((item) => {
            const price = getGuildShopPrice(guildState, currentGuildRegion, item.price);
            return `
            <div class="guild-shop-row">
              <span>${escapeHtml(item.name)}${item.rarity ? ` · ${item.rarity}` : ""} · ${item.shopAvailable === false ? "Craft only" : `${price} gold`}${item.passiveId ? `<small class="guild-equipment-passive">Passive: ${escapeHtml(EQUIPMENT_PASSIVE_DESCRIPTIONS[item.passiveId])}</small>` : ""}</span>
              <button type="button" data-guild-action="buy-equipment" data-equipment-id="${item.id}" ${item.shopAvailable === false || guildState.ownedEquipment.includes(item.id) || guildState.gold < price ? "disabled" : ""}>${guildState.ownedEquipment.includes(item.id) ? "Owned" : item.shopAvailable === false ? "Craft only" : "Buy"}</button>
            </div>`;
          }).join("")}
          <p class="eyebrow guild-spacer">SETTLEMENT DEAL</p>
          ${settlementDeal
            ? `<div class="guild-shop-row"><span>${escapeHtml(settlementDeal.name)} · ${settlementDeal.price} gold · one per visit</span><button type="button" data-guild-action="buy-settlement-deal" ${guildState.gold < settlementDeal.price ? "disabled" : ""}>Buy deal</button></div>`
            : settlementStanding < 2
              ? "<p>Reach Standing 2 (3 Favors) to unlock a discounted rare item and +1 limited-stock slot per visit.</p>"
              : "<p>Settlement deal already claimed this visit.</p>"}
          <p class="eyebrow guild-spacer">CRAFTING</p>
          <div class="guild-shop-row"><span>Potion · 1 Herb + 1 Water</span><button type="button" data-guild-action="craft-potion" ${guildState.gold < 5 || (guildState.materials.field_herb ?? 0) < 1 || (guildState.materials.clean_water ?? 0) < 1 ? "disabled" : ""}>Craft</button></div>
          ${consumableCraftRows}
          ${equipmentCraftRows}
          <p class="eyebrow guild-spacer">MATERIALS &amp; INVENTORY</p>
          <ul class="guild-materials">${materials || "<li>Inventory empty</li>"}</ul>
          <p>${consumableInventory}</p>
          <p>Curios: <b>${guildState.inventory.curio ?? 0}</b> · Rare Blueprints: <b>${guildState.inventory.rare_blueprint ?? 0}</b> · Epic Blueprints: <b>${guildState.inventory.epic_blueprint ?? 0}</b></p>
          ${(guildState.inventory.curio ?? 0) > 0
            ? `<div class="guild-shop-row"><span>Curio · sell for 100 gold or open at camp</span><button type="button" data-guild-action="sell-curio">Sell 1</button><button type="button" data-guild-action="open-curio">Open 1</button></div>`
            : ""}
          ${guildState.codexTags.length ? `<p>Codex: ${guildState.codexTags.map(escapeHtml).join(", ")}</p>` : ""}
          <p class="eyebrow guild-spacer">DISPATCH BOARD</p>
          <p class="eyebrow guild-spacer">DISPATCH QUESTS · ${escapeHtml(GUILD_REGIONS[guildState.questBoardRegion].name.toUpperCase())}</p>
          <p>Accept a posted contract using idle units selected below. Quest rewards are paid when its linked dispatch returns.</p>
          <div class="guild-quest-board">${questBoardRows || "<p>No available contracts.</p>"}</div>
          <span data-quest-status role="status"></span>
          <p>${guildState.dispatches.length}/${rank.dispatchSlots} dispatch slots in use</p>
          <ul class="guild-dispatches">${dispatches || "<li>No active dispatches</li>"}</ul>
          ${guildState.dispatchLog.length
            ? `<p class="eyebrow guild-spacer">RECENT RETURNS</p><ul class="guild-dispatches">${guildState.dispatchLog.slice(0, 3).map((entry) => `<li>${escapeHtml(entry)}</li>`).join("")}</ul>`
            : ""}
          ${idleUnits.length ? dispatchControls : "<p>All idle units are deployed or away.</p>"}
        </section>
      </div>
      <button type="button" class="guild-resume" data-action="close-guild">Return to battle</button>`;
  }

  function updateChapterHeading(): void {
    document.title = `Wardfire — ${activeMap.title} Prototype`;
    chapterSelect.value = activeMap.id;
    chapterNumber.textContent = activeMap.id === "m3-mechanics-lab"
      ? "MECHANICS LAB · TEST ONLY"
      : `CHAPTER ${activeMap.id.slice(2)}`;
    chapterTitle.textContent = activeMap.title;
    regionLabel.textContent = activeMap.id === "m3-mechanics-lab"
      ? "M3 TEST SCENARIO"
      : `ACT I · ${GUILD_REGIONS[activeMap.region ?? "whispering-forest"].name.toUpperCase()}`;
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
    if (activeMap.fog) {
      notes.push("Fog of war · vision radius 5");
    }
    if (activeMap.ambushStart) {
      notes.push("Ambush · Enemy Phase begins first");
    }
    if (activeMap.waves?.length) {
      notes.push(`Reinforcements on turns ${activeMap.waves.map((wave) => wave.turn).join(", ")}`);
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
    openInfoDialog(
      player.name,
      `Level ${player.level} ${player.race} ${player.classId.replaceAll("_", " ")}.`,
      [
        { label: "HP", value: `${player.hp}/${player.maxHp}` },
        { label: "STM / MP", value: `${player.stm}/${player.maxStm} · ${player.mp}/${player.maxMp}` },
        { label: "Movement", value: String(player.movement) },
        { label: "ATK / MAG / DEF", value: `${player.attack} / ${player.magic} / ${player.defense}` },
        { label: "Barrier", value: String(player.barrier) },
        { label: "Spirit Pact", value: player.spiritPact ? `${player.spiritPact.spirit} · ${player.spiritPact.turns} turns` : "None" },
        { label: "Facing", value: player.facing },
        { label: "Statuses", value: player.statuses.map((status) => status.type).join(", ") || "None" },
        { label: "Skills", value: getPlayerSkills(state, player.id).map(({ skill }) => skill.name).join(", ") },
      ],
    );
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
    saveStatus.textContent = "Autosaving battle…";
    saveQueue = saveQueue
      .then(() => saveBattle(snapshot))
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
      ? `${report.message} Choose a red enemy to attack, use an ability, Guard, or Wait to finish this unit.`
      : report.message;
    resetTargeting();
    interactionLocked = false;
    render();
    queueSave(state);
    if (canAutoEndPlayerPhase()) {
      await resolveEnemyPhase();
    }
  }

  function commitState(next: SliceBattleState, nextMessage: string): void {
    state = next;
    message = nextMessage;
    render();
    queueSave(state);
  }

  function reportError(error: unknown): void {
    message = error instanceof Error ? error.message : String(error);
    render();
  }

  function selectPlayer(unitId: string): void {
    const player = state.players.find((candidate) => candidate.id === unitId);
    if (!player) {
      return;
    }
    selectedUnitId = unitId;
    selectedTargetId = null;
    selectedSkillId = null;
    selectedItemId = null;
    selectedRemedyStatuses = [];
    if (state.phase === "player" && !player.turnStarted && player.hp > 0 && !player.defeated) {
      try {
        const report = activatePlayerUnit(state, activeMap, unitId);
        state = report.state;
        mode = getReachablePlayerTiles(state, activeMap, unitId).length
          ? "move"
          : "inspect";
        message = mode === "move"
          ? `${player.name} selected. Blue tiles are reachable; red enemies can be attacked now. Select a blue tile or a red enemy.`
          : `${player.name} selected. Red enemies are in attack range.`;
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
          ? `${player.name} selected. Blue tiles are reachable; red enemies can be attacked now. Select a blue tile or a red enemy.`
          : `${player.name} selected. Red enemies are in attack range.`;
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
    if (mode === "attack" || mode === "inspect" || mode === "move") {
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
    updateChapterHeading();
    const unit = selectedPlayer();
    const canAct = !!unit && isPlayerReady(unit) && !resolvingPhase && !retreated;
    const target = getSelectedTarget();
    const visibleEnemies = getVisibleEnemies(state);

    const activePlayers = state.players.filter(
      (player) => player.hp > 0 && !player.defeated && player.fallCountdown === null,
    );
    const completedPlayers = activePlayers.filter((player) => player.turnEnded).length;
    turnLabel.textContent = state.phase === "player"
      ? `TURN ${state.turn} · PLAYER PHASE · ${completedPlayers}/${activePlayers.length} DONE`
      : state.phase === "enemy"
        ? state.ambushFirstPhasePending
          ? "AMBUSH · ENEMY PHASE"
          : `TURN ${state.turn} · ENEMY PHASE`
      : `BATTLE · ${state.phase.toUpperCase()}`;
    turnLabel.className = `turn-label turn-label--${state.phase}`;
    phaseHelp.textContent = state.phase === "player"
      ? "PLAYER PHASE · Select, move, and act with your allies."
      : state.phase === "enemy"
        ? "ENEMY PHASE · Watch each hostile act in sequence."
        : state.phase === "victory"
          ? "BATTLE COMPLETE · Rewards are ready."
          : "BATTLE OVER · Retry or retreat.";
    phaseButton.disabled =
      state.phase !== "player" || resolvingPhase || interactionLocked || retreated;
    phaseButton.textContent = resolvingPhase ? "Enemy Phase…" : "End Phase Early";
    chapterSelect.disabled = resolvingPhase || interactionLocked;
    requireElement<HTMLButtonElement>('[data-action="load-chapter"]')
      .disabled = resolvingPhase || interactionLocked;
    requireElement<HTMLButtonElement>('[data-action="enemy-threat"]')
      .setAttribute("aria-pressed", String(enemyThreatVisible));
    requireElement<HTMLButtonElement>('[data-action="inspect-map"]')
      .setAttribute("aria-pressed", String(inspectionMode));

    unitList.innerHTML = state.players.map((player) => {
      const healthPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
      const selected = player.id === selectedUnitId ? " unit-button--selected" : "";
      const knockedOut = player.fallCountdown !== null ? " unit-button--fallen" : "";
      const statuses = player.statuses.map((status) => status.type).join(", ");
      const stateLabel = player.defeated
        ? "Defeated"
        : player.fallCountdown !== null
          ? `Fallen · ${player.fallCountdown} turns`
          : player.turnEnded
            ? "Turn complete"
            : player.turnStarted
              ? "Ready"
              : "Unactivated";
      return `
        <li class="unit-list__item">
          <button class="unit-button${selected}${knockedOut}" type="button" data-select-unit="${escapeHtml(player.id)}">
            <span class="unit-marker unit-marker--${escapeHtml(player.race)}"></span>
            <span class="unit-copy">
              <strong>${escapeHtml(player.name)}</strong>
              <span>${escapeHtml(player.classId.replaceAll("_", " "))} · ${escapeHtml(stateLabel)}</span>
              <span class="health-bar"><span style="width:${healthPercent}%"></span></span>
              <small>${player.hp}/${player.maxHp} HP · ${player.stm}/${player.maxStm} STM · ${player.mp}/${player.maxMp} MP${statuses ? ` · ${escapeHtml(statuses)}` : ""}</small>
            </span>
            <span class="level">Lv ${player.level}</span>
          </button>
          <button type="button" class="info-trigger" data-info-player="${escapeHtml(player.id)}" aria-label="Inspect ${escapeHtml(player.name)}">i</button>
        </li>
      `;
    }).join("");

    if (!unit) {
      unitDetail.innerHTML = `
        <p class="eyebrow">UNIT ORDERS</p>
        <p class="detail-prompt">Select a unit on the map or in the roster.</p>
      `;
    } else {
      const skills = getPlayerSkills(state, unit.id);
      const skillButtons = skills.map(({ id, skill, available, reason }) => `
        <button type="button" class="skill-button" data-skill="${escapeHtml(id)}" ${!canAct || !available ? "disabled" : ""} title="${escapeHtml(reason ?? `${skill.name} · ${skill.cooldown} turn cooldown`)}">
          ${escapeHtml(skill.name)} <small>${skill.chargeTurns ? `Charge ${skill.chargeTurns} turn · ` : ""}${skill.cost.stm ? `${skill.cost.stm} STM` : ""}${skill.cost.stm && skill.cost.mp ? " · " : ""}${skill.cost.mp ? `${skill.cost.mp} MP` : ""}${!available && reason ? ` · ${escapeHtml(reason)}` : ""}</small>
        </button>
      `).join("");
      const inventory = getBattleInventory(state).map(({ id, name, count }) => `
        <button type="button" class="skill-button" data-item="${escapeHtml(id)}" ${!canAct || unit.mainActionBlocked ? "disabled" : ""}>
          ${escapeHtml(name)} ×${count}
        </button>
      `).join("");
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
        <div class="facing-controls" aria-label="Set facing">
          <span>Face:</span>
          ${(["north", "east", "south", "west"] as const).map((facing) => `
            <button type="button" data-facing="${facing}" ${!canAct ? "disabled" : ""} aria-pressed="${unit.facing === facing}">${facing[0]?.toUpperCase() ?? ""}</button>
          `).join("")}
        </div>
        <div class="skill-list" aria-label="Skills">${skillButtons}</div>
        <div class="item-list" aria-label="Items">${inventory || "<small>No items left.</small>"}</div>
      `;
    }

    const guardButton = requireElement<HTMLButtonElement>('[data-action="guard"]');
    const waitButton = requireElement<HTMLButtonElement>('[data-action="wait"]');
    const undoButton = requireElement<HTMLButtonElement>('[data-action="undo-movement"]');
    const cancelButton = requireElement<HTMLButtonElement>('[data-action="cancel"]');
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
      : "Return this unit to its position before moving.";
    cancelButton.disabled =
      (mode !== "attack" && mode !== "skill" && mode !== "item") ||
      resolvingPhase ||
      interactionLocked;

    enemyCount.textContent = String(visibleEnemies.filter((enemy) => enemy.hp > 0 && !enemy.defeated).length);
    enemyList.innerHTML = visibleEnemies.map((enemy) => {
      const defeated = enemy.hp <= 0 || enemy.defeated;
      const hpPercent = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
      const statuses = enemy.statuses.map((status) => status.type).join(", ");
      return `
        <li class="enemy-list__item${defeated ? " enemy-list__defeated" : ""}">
          <span class="enemy-glyph enemy-glyph--${escapeHtml(enemy.tag.toLowerCase())}">${escapeHtml(enemy.name.slice(0, 1))}</span>
          <span class="enemy-copy">
            <strong>${escapeHtml(enemy.name)}</strong>
            <small>${defeated ? "Defeated" : `${enemy.hp}/${enemy.maxHp} HP · Lv ${state.level}${enemy.rank !== "normal" ? ` · ${escapeHtml(enemy.rank)}` : ""}${statuses ? ` · ${escapeHtml(statuses)}` : ""}`}</small>
            <span class="health-bar enemy-health"><span style="width:${hpPercent}%"></span></span>
          </span>
          <button type="button" class="info-trigger" data-info-enemy="${escapeHtml(enemy.id)}" aria-label="Inspect ${escapeHtml(enemy.name)}">i</button>
        </li>
      `;
    }).join("");

    const forecast = renderForecast(unit, target);
    forecastPanel.innerHTML = forecast;

    const items = getBattleInventory(state);
    inventoryPanel.innerHTML = `
      <p class="eyebrow">SUPPLIES · ${state.gold} GOLD</p>
      ${items.length
        ? `<ul>${items.map((item) => `<li>${escapeHtml(item.name)} <b>×${item.count}</b></li>`).join("")}</ul>`
        : "<p class=\"detail-prompt\">No consumables remain.</p>"}
      ${state.materials.length ? `<p class="detail-prompt">Materials: ${state.materials.map(escapeHtml).join(", ")}</p>` : ""}
    `;

    battleMessage.textContent = message;
    battleMessage.classList.toggle("battle-message--error", message.toLowerCase().includes("failed"));
    latestLogEntry.textContent = state.log[0] ?? "No battle events yet.";
    battleLog.innerHTML = state.log.slice(0, 20).map((entry) => `<li>${escapeHtml(entry)}</li>`).join("");
    battleLog.hidden = !battleLogExpanded;
    const logToggle = requireElement<HTMLButtonElement>('[data-action="toggle-log"]');
    logToggle.textContent = battleLogExpanded ? "Hide history" : "Show history";
    logToggle.setAttribute("aria-expanded", String(battleLogExpanded));

    renderOutcome();
    view.setScene({
      playerUnits: state.players,
      enemies: visibleEnemies,
      selectedUnitId,
      selectedTargetId,
      selectedTargetPosition: target?.position ?? null,
      movementTiles: movementTiles(),
      attackTiles: targetingTiles(),
      threatTiles: enemyThreatVisible ? getEnemyThreatTiles(state, activeMap) : [],
      fogTiles: getFogTiles(state, activeMap),
      chargeTiles: getPendingChargeTiles(state, activeMap),
      objectivePosition: state.objectivePosition,
    });
  }

  function renderForecast(unit: SlicePlayer | undefined, target: SlicePlayer | SliceEnemy | undefined): string {
    if (!unit) {
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">Select a unit to view available actions.</p>`;
    }
    if (!target || mode === "inspect" || mode === "move") {
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">${mode === "move" ? `${getReachablePlayerTiles(state, activeMap, unit.id).length} reachable tiles. Select a highlighted tile.` : "Choose an action, then select a highlighted target."}</p>`;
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
            <div><span>Counter</span><strong>None</strong></div>
            <div><span>Target HP</span><strong>${target.hp}/${target.maxHp}</strong></div>
          </div>
          <p class="forecast-note">${selectedSkill?.chargeTurns
            ? `Charge: resolves at the start of your next phase. The caster cannot act again this turn; Stun, Silence on Mana charges, Sleep, Paralysis, Freeze, or falling interrupts it. Shock has a 30% interrupt chance. Allies are not hit. The damage figure is an estimate.`
            : "Battle rolls are resolved when confirmed. An eligible follow-up occurs only if the target survives the first hit."}</p>
          <button class="confirm-button" type="button" data-action="confirm-target" ${!isPlayerReady(unit) ? "disabled" : ""}>Confirm ${escapeHtml(skillName ?? "Attack")}</button>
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
          inventory: state.usesGuildInventory ? state.inventory : undefined,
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
          guildState = nextGuild;
          persistBattleAndGuild(state);
        }
      }
      content = `
          <p class="eyebrow">BATTLE COMPLETE</p>
          <h2 id="outcome-title">Victory · ${escapeHtml(activeMap.title)}</h2>
          <p>${rewards.gold} gold · ${rewards.experiencePerUnit} XP per surviving unit${rewards.drops.length ? ` · Materials: ${rewards.drops.map(escapeHtml).join(", ")}` : ""}</p>
          ${FULL_CAMPAIGN_NODES.find((node) => node.id === activeMap.id)?.closingScene ? `<p>${escapeHtml(FULL_CAMPAIGN_NODES.find((node) => node.id === activeMap.id)!.closingScene)}</p>` : ""}
          ${rewards.levelUps.length ? `<p>Level ups: ${rewards.levelUps.map((levelUp) => `${escapeHtml(levelUp.unitName)} → Lv ${levelUp.level}`).join(", ")}</p>` : ""}
          <button type="button" data-action="open-guild">Enter Guild Hall</button>
          <button type="button" data-action="open-world-map">Continue to world map</button>
          <button type="button" data-action="new-battle">Play this battle again</button>
          <button type="button" data-action="choose-chapter">Choose another battle</button>
      `;
    } else if (state.phase === "defeat") {
      content = `
          <p class="eyebrow">PARTY DEFEATED</p>
          <h2 id="outcome-title">The party can no longer continue.</h2>
          <p>Retry the battle without a penalty, or retreat to camp without rewards.</p>
          <button type="button" data-action="retry">Retry battle</button>
          <button type="button" data-action="retreat">Retreat to camp</button>
          <button type="button" data-action="choose-chapter">Choose another battle</button>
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
    if (resolvingPhase || interactionLocked || retreated) {
      return;
    }
    if (inspectionMode) {
      inspectionMode = false;
      inspectTileAtPosition(position);
      render();
      return;
    }
    const playerAtPosition = state.players.find(
      (player) => !player.defeated && samePosition(player.position, position),
    );
    const enemyAtPosition = getVisibleEnemies(state).find(
      (enemy) => !enemy.defeated && enemy.hp > 0 && samePosition(enemy.position, position),
    );
    if (playerAtPosition && mode !== "skill" && mode !== "item") {
      if (playerAtPosition.id === selectedUnitId && mode === "move") {
        mode = "inspect";
        message = `${playerAtPosition.name}'s movement preview is closed. Select them again to reopen it.`;
        render();
      } else {
        selectPlayer(playerAtPosition.id);
      }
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
    selectedUnitId = null;
    resetTargeting();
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
            inventory: state.usesGuildInventory ? state.inventory : undefined,
            woundedUnitIds: state.players.filter((player) => player.wounded).map((player) => player.id),
          },
        );
        if (nextGuild !== guildState) {
          guildState = nextGuild;
          await saveGuild(guildState);
        }
      }
      await deleteBattleSave(activeMap.id);
      retreated = true;
      enemyThreatVisible = false;
      inspectionMode = false;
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
      await deleteBattleSave(activeMap.id);
      state = createGuildBattleState(activeMap);
      enemyThreatVisible = false;
      inspectionMode = false;
      battleLogExpanded = false;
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
      const saved = await loadBattle(map.id);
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
      inspectionMode = false;
      battleLogExpanded = false;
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

  root.addEventListener("click", (event) => {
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

    const unitId = button.dataset.selectUnit;
    if (unitId) {
      selectPlayer(unitId);
      return;
    }
    const infoPlayerId = button.dataset.infoPlayer;
    if (infoPlayerId) {
      const player = state.players.find((unit) => unit.id === infoPlayerId);
      if (player) {
        showPlayerInfo(player);
      }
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
    const facing = button.dataset.facing;
    if (facing) {
      const unit = selectedPlayer();
      if (!unit) {
        return;
      }
      try {
        const next = setPlayerFacing(state, unit.id, facing as SlicePlayer["facing"]);
        commitState(next, `${unit.name} faces ${facing}.`);
      } catch (error: unknown) {
        reportError(error);
      }
      return;
    }

    switch (button.dataset.action) {
      case "enemy-threat":
        enemyThreatVisible = !enemyThreatVisible;
        inspectionMode = false;
        message = enemyThreatVisible
          ? "Red danger tiles show where enemies can attack this turn."
          : "Enemy danger range hidden.";
        render();
        break;
      case "inspect-map":
        inspectionMode = !inspectionMode;
        message = inspectionMode
          ? "Select any unit or terrain tile to inspect it."
          : "Map inspection closed.";
        render();
        break;
      case "undo-movement":
        undoSelectedMovement();
        break;
      case "toggle-log":
        battleLogExpanded = !battleLogExpanded;
        render();
        break;
      case "close-info":
        infoDialog.close();
        break;
      case "open-world-map":
        openWorldMap();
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
        worldMapDialog.close();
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
          infoDialog.close();
          void loadSelectedChapter();
        }
        break;
      }
      case "start-campaign-node": {
        const nodeId = button.dataset.nodeId;
        const node = nodeId ? FULL_CAMPAIGN_NODES.find((candidate) => candidate.id === nodeId) : undefined;
        if (node) {
          chapterSelect.value = node.chapterId;
          infoDialog.close();
          void loadSelectedChapter();
        }
        break;
      }
      case "open-guild":
        openGuildHall();
        break;
      case "close-guild":
        guildDialog.close();
        render();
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
        inspectionMode = false;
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
        chapterSelect.focus();
        break;
      case "load-chapter":
        void loadSelectedChapter();
        break;
      case "end-phase":
        if (state.phase !== "player" || resolvingPhase || retreated) {
          return;
        }
        void resolveEnemyPhase();
        break;
    }
  });

  infoDialog.addEventListener("click", (event) => {
    if (event.target === infoDialog) {
      infoDialog.close();
    }
  });

  guildDialog.addEventListener("click", (event) => {
    if (event.target === guildDialog) {
      guildDialog.close();
      return;
    }
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const button = target.closest<HTMLButtonElement>("button");
    if (!button) return;
    const action = button.dataset.guildAction;
    if (!action) return;
    if (action === "squad") {
      const unitId = button.dataset.unitId;
      if (unitId) guildState = setSquadMember(guildState, unitId);
    } else if (action === "promote") {
      const unitId = button.dataset.unitId;
      const card = button.closest<HTMLElement>(".guild-roster-card");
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
        activeMap.region ?? "whispering-forest",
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
        guildState = buyGuildItem(guildState, itemId, activeMap.region ?? "whispering-forest");
      }
    } else if (action === "buy-material") {
      const materialId = button.dataset.materialId;
      if (materialId) {
        guildState = buyGuildMaterial(
          guildState,
          materialId,
          activeMap.region ?? "whispering-forest",
        );
      }
    } else if (action === "buy-equipment") {
      const equipmentId = button.dataset.equipmentId;
      if (equipmentId) {
        guildState = buyGuildEquipment(
          guildState,
          equipmentId,
          activeMap.region ?? "whispering-forest",
        );
      }
    } else if (action === "buy-settlement-deal") {
      guildState = buyGuildSettlementDeal(
        guildState,
        activeMap.region ?? "whispering-forest",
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
      guildState = openGuildCurios(guildState, 1, activeMap.region ?? "whispering-forest");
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
          activeMap.region ?? "whispering-forest",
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

  guildDialog.addEventListener("change", (event) => {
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

  render();
  void view.start().then(() => {
    mapStatus.textContent = "Map artwork loaded.";
  }).catch((error: unknown) => {
    const detail = error instanceof Error ? error.message : String(error);
    mapStatus.textContent = `Map artwork failed: ${detail}`;
    mapStatus.classList.add("map-status--error");
  });
  void loadGuild().then((savedGuild) => {
    if (savedGuild) {
      guildState = savedGuild;
    }
    return loadBattle();
  }).then((saved) => {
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
      state = createGuildBattleState(activeMap);
      saveStatus.textContent = "Autosave ready · no previous battle";
    }
    render();
    if (!saved) {
      queueSave(state);
    }
    if (state.phase === "enemy") {
      void resolveEnemyPhase(false);
    }
  }).catch((error: unknown) => {
    const detail = error instanceof Error ? error.message : String(error);
    saveStatus.textContent = `Unable to load battle save: ${detail}`;
    message = `Battle save could not be loaded: ${detail}`;
    console.error("Wardfire battle save could not be loaded.", error);
    render();
  });
}
