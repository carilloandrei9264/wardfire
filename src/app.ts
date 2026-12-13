import chapterOneData from "./data/ch01.json";
import { parseChapterMap, type GridPosition } from "./engine/map";
import {
  activatePlayerUnit,
  basicAttack,
  createSliceBattleState,
  endPlayerPhase,
  getBattleInventory,
  getPlayerAttackTargets,
  getPlayerItemTargets,
  getPlayerSkills,
  getPlayerSkillTargets,
  getReachablePlayerTiles,
  guardPlayer,
  movePlayer,
  previewPlayerAttack,
  previewPlayerSkill,
  setPlayerFacing,
  usePlayerItem,
  usePlayerSkill,
  waitPlayer,
  type ActionReport,
  type SliceBattleState,
  type SliceEnemy,
  type SlicePlayer,
  type TargetOption,
} from "./engine/slice-battle";
import {
  deleteBattleSave,
  loadBattle,
  saveBattle,
} from "./engine/save";
import { BattleMapView } from "./render/battle-map";
import type { ZoomLevel } from "./render/camera";

type InteractionMode = "inspect" | "move" | "attack" | "skill" | "item";

const chapterOne = parseChapterMap(chapterOneData);

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div>
          <a class="wordmark" href="/" aria-label="Wardfire home">WARDFIRE</a>
          <span class="prototype-tag">PROTOTYPE · M2</span>
        </div>
        <div class="chapter-heading">
          <p class="eyebrow">CHAPTER 01</p>
          <h1>${chapterOne.title}</h1>
        </div>
        <div class="topbar-status"><span class="status-dot"></span> TEST BATTLE</div>
      </header>

      <section class="battle-heading" aria-label="Battle overview">
        <div>
          <p class="eyebrow">WHISPERING FOREST</p>
          <h2>First steps on the road</h2>
        </div>
        <div class="turn-controls">
          <span data-turn-label class="turn-label">TURN 1 · PLAYER PHASE</span>
          <button type="button" class="phase-button" data-action="end-phase">
            End Player Phase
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
            <button type="button" data-action="move" disabled>Move</button>
            <button type="button" data-action="attack" disabled>Basic Attack</button>
            <button type="button" data-action="guard" disabled>Guard</button>
            <button type="button" data-action="wait" disabled>Wait</button>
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
              <span class="map-size">${chapterOne.width} × ${chapterOne.height}</span>
            </div>
            <div class="camera-controls" aria-label="Map camera controls">
              <button type="button" data-camera="out" aria-label="Zoom out">−</button>
              <span data-zoom-level aria-live="polite">3×</span>
              <button type="button" data-camera="in" aria-label="Zoom in">+</button>
              <button type="button" data-camera="reset" aria-label="Reset map view">Reset</button>
            </div>
          </div>
          <div class="canvas-viewport">
            <canvas
              data-battle-map
              tabindex="0"
              role="img"
              aria-label="Interactive Chapter 1 tactical map. Select a unit, choose an action, then select a highlighted tile or target. Drag to pan; use the mouse wheel to zoom."
            ></canvas>
            <div class="map-compass" aria-hidden="true"><span>N</span><i></i></div>
          </div>
          <div class="map-footer">
            <span data-map-status role="status" aria-live="polite">Loading map artwork…</span>
            <span>Click to select <b>·</b> Drag to pan <b>·</b> Wheel to zoom</span>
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
            </ul>
          </div>
        </aside>
      </section>

      <section class="battle-log-panel" aria-label="Battle log">
        <div>
          <p class="eyebrow">FIELD REPORT</p>
          <p class="battle-log-note" data-save-status role="status" aria-live="polite">
            Autosave initializing…
          </p>
        </div>
        <ol data-battle-log aria-live="polite"></ol>
      </section>

      <section data-outcome></section>
      <footer class="page-footer">
        <span>WARDFIRE · THE FIRST BATTLE PROTOTYPE</span>
        <span>SLICE 1 · PROVISIONAL BALANCE</span>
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
  const unitList = requireElement<HTMLElement>("[data-unit-list]");
  const unitDetail = requireElement<HTMLElement>("[data-unit-detail]");
  const battleMessage = requireElement<HTMLElement>("[data-battle-message]");
  const enemyList = requireElement<HTMLElement>("[data-enemy-list]");
  const enemyCount = requireElement<HTMLElement>("[data-enemy-count]");
  const forecastPanel = requireElement<HTMLElement>("[data-forecast]");
  const inventoryPanel = requireElement<HTMLElement>("[data-inventory]");
  const battleLog = requireElement<HTMLOListElement>("[data-battle-log]");
  const saveStatus = requireElement<HTMLElement>("[data-save-status]");
  const outcomePanel = requireElement<HTMLElement>("[data-outcome]");
  const phaseButton = requireElement<HTMLButtonElement>('[data-action="end-phase"]');

  let state = createSliceBattleState(chapterOne);
  let selectedUnitId: string | null = null;
  let selectedTargetId: string | null = null;
  let selectedSkillId: string | null = null;
  let selectedItemId: string | null = null;
  let mode: InteractionMode = "inspect";
  let message = "Select a unit to inspect its status and orders.";
  let resolvingPhase = false;
  let retreated = false;
  let saveQueue = Promise.resolve();

  const view = new BattleMapView(
    canvas,
    chapterOne,
    handleTileClick,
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
      !unit.mainActionBlocked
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

  function commit(report: ActionReport): void {
    state = report.state;
    message = report.message;
    resetTargeting();
    render();
    queueSave(state);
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
    mode = "inspect";
    if (state.phase === "player" && !player.turnStarted && player.hp > 0 && !player.defeated) {
      try {
        const report = activatePlayerUnit(state, chapterOne, unitId);
        state = report.state;
        message = report.message;
        render();
        queueSave(state);
        return;
      } catch (error: unknown) {
        reportError(error);
        return;
      }
    }
    message = player.fallCountdown !== null
      ? `${player.name} is fallen. Revive them before their countdown expires.`
      : player.turnEnded
        ? `${player.name} has finished this turn.`
        : `${player.name} is selected. Choose an action or inspect a target.`;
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
    return getReachablePlayerTiles(state, chapterOne, unit.id).map((tile) => tile.position);
  }

  function targetingTiles(): GridPosition[] {
    const unit = selectedPlayer();
    if (!unit) {
      return [];
    }
    if (mode === "attack") {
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
    const unit = selectedPlayer();
    const canAct = !!unit && isPlayerReady(unit) && !resolvingPhase && !retreated;
    const reachable = unit ? getReachablePlayerTiles(state, chapterOne, unit.id) : [];
    const target = getSelectedTarget();

    turnLabel.textContent = state.phase === "player" || state.phase === "enemy"
      ? `TURN ${state.turn} · ${state.phase.toUpperCase()} PHASE`
      : `BATTLE · ${state.phase.toUpperCase()}`;
    phaseButton.disabled = state.phase !== "player" || resolvingPhase || retreated;
    phaseButton.textContent = resolvingPhase ? "Enemy Phase…" : "End Player Phase";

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
        <li>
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
          ${escapeHtml(skill.name)} <small>${skill.cost.stm ? `${skill.cost.stm} STM` : ""}${skill.cost.stm && skill.cost.mp ? " · " : ""}${skill.cost.mp ? `${skill.cost.mp} MP` : ""}${!available && reason ? ` · ${escapeHtml(reason)}` : ""}</small>
        </button>
      `).join("");
      const inventory = getBattleInventory(state).map(({ id, name, count }) => `
        <button type="button" class="skill-button" data-item="${escapeHtml(id)}" ${!canAct ? "disabled" : ""}>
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
        <p class="detail-prompt">Statuses: ${escapeHtml(statusText)}${unit.fallCountdown !== null ? ` · Death countdown ${unit.fallCountdown}` : ""}</p>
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

    const moveButton = requireElement<HTMLButtonElement>('[data-action="move"]');
    const attackButton = requireElement<HTMLButtonElement>('[data-action="attack"]');
    const guardButton = requireElement<HTMLButtonElement>('[data-action="guard"]');
    const waitButton = requireElement<HTMLButtonElement>('[data-action="wait"]');
    const cancelButton = requireElement<HTMLButtonElement>('[data-action="cancel"]');
    moveButton.disabled = !canAct || unit!.hasMoved || unit!.hasActed || reachable.length === 0;
    attackButton.disabled = !canAct || unit!.hasActed || !unit!.basicAttack || unit!.stm < 5;
    guardButton.disabled = !canAct || unit!.hasActed;
    waitButton.disabled = !canAct;
    cancelButton.disabled = mode === "inspect" || resolvingPhase;

    enemyCount.textContent = String(state.enemies.filter((enemy) => enemy.hp > 0 && !enemy.defeated).length);
    enemyList.innerHTML = state.enemies.map((enemy) => {
      const defeated = enemy.hp <= 0 || enemy.defeated;
      const hpPercent = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
      const statuses = enemy.statuses.map((status) => status.type).join(", ");
      return `
        <li class="${defeated ? "enemy-list__defeated" : ""}">
          <span class="enemy-glyph enemy-glyph--${escapeHtml(enemy.tag.toLowerCase())}">${escapeHtml(enemy.name.slice(0, 1))}</span>
          <span class="enemy-copy">
            <strong>${escapeHtml(enemy.name)}</strong>
            <small>${defeated ? "Defeated" : `${enemy.hp}/${enemy.maxHp} HP · Lv ${state.level}${statuses ? ` · ${escapeHtml(statuses)}` : ""}`}</small>
            <span class="health-bar enemy-health"><span style="width:${hpPercent}%"></span></span>
          </span>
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
    battleLog.innerHTML = state.log.slice(0, 5).map((entry) => `<li>${escapeHtml(entry)}</li>`).join("");

    renderOutcome();
    view.setScene({
      playerUnits: state.players,
      enemies: state.enemies,
      selectedUnitId,
      selectedTargetId,
      selectedTargetPosition: target?.position ?? null,
      movementTiles: movementTiles(),
      attackTiles: mode === "move" ? [] : targetingTiles(),
    });

    if (!unit) {
      moveButton.disabled = true;
      attackButton.disabled = true;
      guardButton.disabled = true;
      waitButton.disabled = true;
    }
  }

  function renderForecast(unit: SlicePlayer | undefined, target: SlicePlayer | SliceEnemy | undefined): string {
    if (!unit) {
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">Select a unit to view available actions.</p>`;
    }
    if (!target || mode === "inspect" || mode === "move") {
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">${mode === "move" ? `${getReachablePlayerTiles(state, chapterOne, unit.id).length} reachable tiles. Select a highlighted tile.` : "Choose an action, then select a highlighted target."}</p>`;
    }
    try {
      const forecast = mode === "attack"
        ? previewPlayerAttack(state, chapterOne, unit.id, target.id)
        : mode === "skill" && selectedSkillId
          ? previewPlayerSkill(state, chapterOne, unit.id, selectedSkillId, target.id)
          : undefined;
      const skillName = selectedSkillId
        ? getPlayerSkills(state, unit.id).find((entry) => entry.id === selectedSkillId)?.skill.name
        : "Basic Attack";
      if (forecast) {
        const followUp =
          mode === "attack" &&
          unit.speed >= target.speed + 5 &&
          unit.stm >= 10;
        return `
          <p class="eyebrow">ATTACK FORECAST</p>
          <h3>${escapeHtml(skillName ?? "Attack")} <span>→ ${escapeHtml(target.name)}</span></h3>
          <div class="forecast-stats">
            <div><span>Hit chance</span><strong>${forecast.hitChance}%</strong></div>
            <div><span>Damage on hit</span><strong>${forecast.damage}</strong></div>
            <div><span>Critical chance</span><strong>${forecast.critChance}%</strong></div>
            <div><span>Critical damage</span><strong>${forecast.criticalDamage}</strong></div>
            <div><span>Follow-up</span><strong>${followUp ? "Eligible" : "No"}</strong></div>
            <div><span>Counter</span><strong>None</strong></div>
            <div><span>Target HP</span><strong>${target.hp}/${target.maxHp}</strong></div>
          </div>
          <p class="forecast-note">Battle rolls are resolved when confirmed. An eligible follow-up occurs only if the target survives the first hit.</p>
          <button class="confirm-button" type="button" data-action="confirm-target" ${!isPlayerReady(unit) ? "disabled" : ""}>Confirm ${escapeHtml(skillName ?? "Attack")}</button>
        `;
      }
      const actionLabel = mode === "item"
        ? getBattleInventory(state).find((item) => item.id === selectedItemId)?.name
        : skillName;
      return `
        <p class="eyebrow">${mode === "item" ? "ITEM TARGET" : "SKILL TARGET"}</p>
        <h3>${escapeHtml(actionLabel ?? "Action")} <span>→ ${escapeHtml(target.name)}</span></h3>
        <p class="forecast-note">${target.hp <= 0 ? `Death countdown: ${(target as SlicePlayer).fallCountdown ?? 0} turn(s).` : `Current HP: ${target.hp}/${target.maxHp}.`}</p>
        <button class="confirm-button" type="button" data-action="confirm-target" ${!isPlayerReady(unit) ? "disabled" : ""}>Confirm ${escapeHtml(actionLabel ?? "action")}</button>
      `;
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      return `<p class="eyebrow">ACTION PREVIEW</p><p class="detail-prompt">${escapeHtml(detail)}</p>`;
    }
  }

  function renderOutcome(): void {
    if (retreated) {
      outcomePanel.innerHTML = `
        <section class="outcome-panel">
          <p class="eyebrow">BACK AT CAMP</p>
          <h2>You retreated from the Whispering Forest.</h2>
          <p>No battle rewards were claimed. The autosave was cleared.</p>
          <button type="button" data-action="new-battle">Start a new test battle</button>
        </section>
      `;
      return;
    }
    if (state.phase === "victory" && state.rewards) {
      const rewards = state.rewards;
      outcomePanel.innerHTML = `
        <section class="outcome-panel outcome-panel--victory">
          <p class="eyebrow">BATTLE COMPLETE</p>
          <h2>Victory in the Whispering Forest</h2>
          <p>${rewards.gold} gold · ${rewards.experiencePerUnit} XP per surviving unit${rewards.drops.length ? ` · Materials: ${rewards.drops.map(escapeHtml).join(", ")}` : ""}</p>
          ${rewards.levelUps.length ? `<p>Level ups: ${rewards.levelUps.map((levelUp) => `${escapeHtml(levelUp.unitName)} → Lv ${levelUp.level}`).join(", ")}</p>` : ""}
          <button type="button" data-action="new-battle">Play test battle again</button>
        </section>
      `;
      return;
    }
    if (state.phase === "defeat") {
      outcomePanel.innerHTML = `
        <section class="outcome-panel outcome-panel--defeat">
          <p class="eyebrow">PARTY DEFEATED</p>
          <h2>The party can no longer continue.</h2>
          <p>Retry the battle without a penalty, or retreat to camp without rewards.</p>
          <button type="button" data-action="retry">Retry battle</button>
          <button type="button" data-action="retreat">Retreat to camp</button>
        </section>
      `;
      return;
    }
    outcomePanel.innerHTML = "";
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
        commit(usePlayerSkill(state, chapterOne, unit.id, skillId!, unit.id));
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
    if (resolvingPhase || retreated) {
      return;
    }
    const playerAtPosition = state.players.find(
      (player) => !player.defeated && samePosition(player.position, position),
    );
    const enemyAtPosition = state.enemies.find(
      (enemy) => !enemy.defeated && enemy.hp > 0 && samePosition(enemy.position, position),
    );
    if (mode === "inspect") {
      if (playerAtPosition) {
        selectPlayer(playerAtPosition.id);
      } else if (enemyAtPosition) {
        selectedTargetId = enemyAtPosition.id;
        message = `${enemyAtPosition.name}: ${enemyAtPosition.hp}/${enemyAtPosition.maxHp} HP. Select a party member to act.`;
        render();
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
      if (mode === "move") {
        const report = movePlayer(state, chapterOne, unit.id, position);
        commit(report);
        return;
      }
      if (mode === "attack" && enemyAtPosition) {
        selectedTargetId = enemyAtPosition.id;
        message = `${enemyAtPosition.name} selected. Review the forecast and confirm the attack.`;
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
        commit(basicAttack(state, chapterOne, unit.id, target.id));
      } else if (mode === "skill" && selectedSkillId) {
        commit(usePlayerSkill(state, chapterOne, unit.id, selectedSkillId, target.id));
      } else if (mode === "item" && selectedItemId) {
        commit(usePlayerItem(state, chapterOne, unit.id, selectedItemId, target.id));
      }
    } catch (error: unknown) {
      reportError(error);
    }
  }

  async function retreat(): Promise<void> {
    try {
      await saveQueue;
      await deleteBattleSave();
      retreated = true;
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
      await deleteBattleSave();
      state = createSliceBattleState(chapterOne);
      selectedUnitId = null;
      selectedTargetId = null;
      selectedSkillId = null;
      selectedItemId = null;
      mode = "inspect";
      retreated = false;
      message = "A new Chapter 1 test battle is ready.";
      render();
      queueSave(state);
    } catch (error: unknown) {
      reportError(error);
      saveStatus.textContent = `Unable to start a new battle: ${error instanceof Error ? error.message : String(error)}`;
    }
  }

  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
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
      case "move":
        mode = "move";
        selectedTargetId = null;
        message = "Select a highlighted tile to move. Movement does not end the unit's action.";
        render();
        break;
      case "attack":
        beginTargeting("attack");
        break;
      case "guard": {
        const unit = selectedPlayer();
        if (!unit) {
          return;
        }
        try {
          commit(guardPlayer(state, chapterOne, unit.id));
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
          commit(waitPlayer(state, chapterOne, unit.id));
        } catch (error: unknown) {
          reportError(error);
        }
        break;
      }
      case "cancel":
        resetTargeting();
        message = "Targeting cancelled.";
        render();
        break;
      case "confirm-target":
        confirmTarget();
        break;
      case "retry":
        state = createSliceBattleState(chapterOne);
        selectedUnitId = null;
        selectedTargetId = null;
        selectedSkillId = null;
        selectedItemId = null;
        retreated = false;
        message = "Battle restarted without a retry penalty.";
        render();
        queueSave(state);
        break;
      case "retreat":
        void retreat();
        break;
      case "new-battle":
        void startNewBattle();
        break;
      case "end-phase":
        if (state.phase !== "player" || resolvingPhase || retreated) {
          return;
        }
        resolvingPhase = true;
        render();
        try {
          state = endPlayerPhase(state, chapterOne, undefined, (snapshot) => queueSave(snapshot));
          message = state.phase === "defeat"
            ? "The party was defeated during the Enemy Phase."
            : state.phase === "victory"
              ? "All hostiles were defeated."
              : `Enemy Phase resolved. Player Phase ${state.turn} is ready.`;
          render();
          queueSave(state);
        } catch (error: unknown) {
          reportError(error);
        } finally {
          resolvingPhase = false;
          render();
        }
        break;
    }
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
  void loadBattle().then((saved) => {
    if (saved) {
      state = saved.state;
      message = `Battle restored from autosave (${new Date(saved.savedAt).toLocaleString()}).`;
      saveStatus.textContent = `Restored · ${new Date(saved.savedAt).toLocaleString()}`;
    } else {
      saveStatus.textContent = "Autosave ready · no previous battle";
    }
    render();
  }).catch((error: unknown) => {
    const detail = error instanceof Error ? error.message : String(error);
    saveStatus.textContent = `Unable to load battle save: ${detail}`;
    message = `Battle save could not be loaded: ${detail}`;
    console.error("Wardfire battle save could not be loaded.", error);
    render();
  });
}
