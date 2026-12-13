import chapterOneData from "./data/ch01.json";
import { parseChapterMap } from "./engine/map";
import {
  beginNextPlayerPhase,
  createBattleState,
  getAttackableEnemies,
  getReachableTiles,
  movePlayerUnit,
  resolvePlayerBasicAttack,
  waitPlayerUnit,
} from "./engine/battle";
import { forecastBasicAttack } from "./engine/combat";
import { BattleMapView } from "./render/battle-map";
import type { ZoomLevel } from "./render/camera";

type InteractionMode = "inspect" | "move" | "attack";

const chapterOne = parseChapterMap(chapterOneData);

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div>
          <a class="wordmark" href="/" aria-label="Wardfire home">WARDFIRE</a>
          <span class="prototype-tag">PROTOTYPE · M1</span>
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
          <button type="button" class="phase-button" data-action="next-phase">
            Next test turn
          </button>
        </div>
      </section>

      <section class="battle-layout" aria-label="Chapter map">
        <aside class="panel roster-panel">
          <div class="panel-title">
            <div>
              <p class="eyebrow">YOUR PARTY</p>
              <h2>Traveling guild</h2>
            </div>
            <span class="count-pill">${chapterOne.playerUnits.length}</span>
          </div>
          <ul class="unit-list" data-unit-list></ul>
          <section class="unit-detail" data-unit-detail aria-live="polite">
            <p class="eyebrow">UNIT ORDERS</p>
            <p class="detail-prompt">Select a unit on the map or in the roster.</p>
          </section>
          <div class="action-menu" data-action-menu>
            <button type="button" data-action="move" disabled>Move</button>
            <button type="button" data-action="attack" disabled>Attack</button>
            <button type="button" data-action="wait" disabled>Wait</button>
            <button type="button" data-action="cancel" disabled>Cancel</button>
          </div>
          <p class="battle-message" data-battle-message role="status" aria-live="polite">
            Select a unit to inspect its movement and orders.
          </p>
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
              aria-label="Interactive Chapter 1 tactical map. Select a unit, then choose Move or Attack. Drag to pan; use the mouse wheel to zoom."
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
          <section class="forecast-panel" data-forecast aria-live="polite">
            <p class="eyebrow">ATTACK FORECAST</p>
            <p class="detail-prompt">Select a unit, then choose Attack to preview a target.</p>
          </section>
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
          <p class="battle-log-note">M1 test mode: enemies do not take turns yet.</p>
        </div>
        <ol data-battle-log aria-live="polite"></ol>
      </section>

      <footer class="page-footer">
        <span>WARDFIRE · THE FIRST BATTLE PROTOTYPE</span>
        <span>DESIGN VALUES ARE PROVISIONAL FOR SLICE 1</span>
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
  const status = requireElement<HTMLElement>("[data-map-status]");
  const zoomLevel = requireElement<HTMLElement>("[data-zoom-level]");
  const turnLabel = requireElement<HTMLElement>("[data-turn-label]");
  const unitList = requireElement<HTMLElement>("[data-unit-list]");
  const unitDetail = requireElement<HTMLElement>("[data-unit-detail]");
  const battleMessage = requireElement<HTMLElement>("[data-battle-message]");
  const enemyList = requireElement<HTMLElement>("[data-enemy-list]");
  const enemyCount = requireElement<HTMLElement>("[data-enemy-count]");
  const forecastPanel = requireElement<HTMLElement>("[data-forecast]");
  const battleLog = requireElement<HTMLOListElement>("[data-battle-log]");
  const zoomOut = requireElement<HTMLButtonElement>('[data-camera="out"]');
  const zoomIn = requireElement<HTMLButtonElement>('[data-camera="in"]');
  const reset = requireElement<HTMLButtonElement>('[data-camera="reset"]');

  let state = createBattleState(chapterOne);
  let selectedUnitId: string | null = null;
  let selectedTargetId: string | null = null;
  let mode: InteractionMode = "inspect";
  let message = "Select a unit to inspect its movement and orders.";
  let battleLogEntries = [
    "Chapter 1 test battle ready. Select any player unit to begin.",
  ];

  const view = new BattleMapView(
    canvas,
    chapterOne,
    handleTileClick,
    (zoom: ZoomLevel) => {
      zoomLevel.textContent = `${zoom}×`;
    },
  );
  zoomOut.addEventListener("click", () => view.zoom(-1));
  zoomIn.addEventListener("click", () => view.zoom(1));
  reset.addEventListener("click", () => view.resetCamera());

  function addLogEntry(entry: string): void {
    battleLogEntries = [entry, ...battleLogEntries].slice(0, 5);
  }

  function selectedPlayer() {
    return state.playerUnits.find((unit) => unit.id === selectedUnitId);
  }

  function selectedEnemy() {
    return state.enemies.find(
      (enemy) => enemy.id === selectedTargetId && enemy.hp > 0,
    );
  }

  function render(): void {
    const player = selectedPlayer();
    const reachable = player && mode === "move" ? getReachableTiles(state, chapterOne, player.id) : [];
    const attackable = player && mode === "attack" ? getAttackableEnemies(state, player.id) : [];
    const target = selectedEnemy();
    const forecast =
      player?.basicAttack && target
        ? forecastBasicAttack(player, player.position, target, chapterOne)
        : null;

    view.setScene({
      playerUnits: state.playerUnits,
      enemies: state.enemies,
      selectedUnitId,
      selectedTargetId,
      movementTiles: reachable.map((tile) => tile.position),
      attackTiles: attackable.map((enemy) => enemy.position),
    });

    turnLabel.textContent = `TURN ${state.turn} · PLAYER PHASE · ENEMIES IDLE`;
    unitList.innerHTML = state.playerUnits
      .map((unit) => {
        const selected = unit.id === selectedUnitId;
        const unitStatus = unit.turnEnded
          ? "Done"
          : unit.hasMoved
            ? "Moved"
            : "Ready";
        return `
          <li>
            <button
              type="button"
              class="unit-card${selected ? " unit-card--selected" : ""}${unit.turnEnded ? " unit-card--done" : ""}"
              data-unit-id="${unit.id}"
              aria-pressed="${selected}"
            >
              <span class="unit-marker unit-marker--${unit.race}" aria-hidden="true"></span>
              <span class="unit-copy">
                <strong>${unit.name}</strong>
                <span>${unit.className} · Lv ${unit.level}</span>
              </span>
              <span class="level">${unitStatus}</span>
            </button>
            <span class="roster-health" aria-label="${unit.hp} of ${unit.maxHp} HP">
              <span style="width:${(unit.hp / unit.maxHp) * 100}%"></span>
            </span>
          </li>
        `;
      })
      .join("");

    unitDetail.innerHTML = player
      ? `
          <p class="eyebrow">SELECTED UNIT</p>
          <h3>${player.name}</h3>
          <p class="unit-detail-class">${player.className} · Level ${player.level}</p>
          <div class="detail-stats">
            <span>HP <strong>${player.hp} / ${player.maxHp}</strong></span>
            <span>Move <strong>${player.movement}</strong></span>
            ${
              player.basicAttack
                ? `<span>ATK <strong>${player.basicAttack.offense}</strong></span>`
                : `<span>Weapon <strong>Skill only in M1</strong></span>`
            }
          </div>
        `
      : `
          <p class="eyebrow">UNIT ORDERS</p>
          <p class="detail-prompt">Select a unit on the map or in the roster.</p>
        `;

    const canOrder = Boolean(player && !player.turnEnded && !state.victory);
    setButtonDisabled("move", !canOrder || Boolean(player?.hasMoved || player?.hasActed));
    setButtonDisabled("attack", !canOrder || Boolean(player?.hasActed || !player?.basicAttack));
    setButtonDisabled("wait", !canOrder);
    setButtonDisabled("cancel", mode === "inspect");
    setButtonDisabled("confirm-attack", !forecast || !target || !player);

    battleMessage.textContent = message;
    battleMessage.classList.toggle("battle-message--error", message.startsWith("Cannot"));

    if (mode === "move") {
      forecastPanel.innerHTML = `
        <p class="eyebrow">MOVEMENT</p>
        <p class="detail-prompt">Choose a highlighted tile. Forest and rough cost 2 movement; walls block movement.</p>
      `;
    } else if (mode === "attack" && forecast && target && player) {
      const followUp = player.speed >= target.speed + 5;
      forecastPanel.innerHTML = `
        <p class="eyebrow">ATTACK FORECAST</p>
        <h3>${player.name} <span>→</span> ${target.name}</h3>
        <div class="forecast-stats">
          <span>Hit chance <strong>${formatPercent(forecast.hitChance)}</strong></span>
          <span>Damage on hit <strong>${forecast.damage}${forecast.criticalDamage > forecast.damage ? `–${forecast.criticalDamage}` : ""}</strong></span>
          <span>Critical chance <strong>${formatPercent(forecast.critChance)}</strong></span>
          <span>Distance <strong>${forecast.distance}</strong></span>
          <span>Counter <strong>None</strong></span>
          <span>Follow-up <strong>${followUp ? "Eligible" : "No"}</strong></span>
        </div>
        <p class="forecast-note">Damage range includes a possible critical hit. Confirm to roll hit and critical chance.</p>
        <button type="button" class="confirm-button" data-action="confirm-attack">Confirm attack</button>
      `;
    } else if (mode === "attack" && !player?.basicAttack) {
      forecastPanel.innerHTML = `
        <p class="eyebrow">ATTACK FORECAST</p>
        <p class="detail-prompt">Staff and book strikes are deferred. Caster skills are not in M1.</p>
      `;
    } else if (mode === "attack") {
      forecastPanel.innerHTML = attackable.length
        ? `
            <p class="eyebrow">ATTACK FORECAST</p>
            <p class="detail-prompt">Choose an enemy on a highlighted tile. Attacks do not require line of sight.</p>
          `
        : `
            <p class="eyebrow">ATTACK FORECAST</p>
            <p class="detail-prompt">No enemies are in range. Move closer or cancel the order.</p>
          `;
    } else {
      forecastPanel.innerHTML = `
        <p class="eyebrow">ATTACK FORECAST</p>
        <p class="detail-prompt">Select a weapon user, then choose Attack to preview a target.</p>
      `;
    }

    const livingEnemies = state.enemies.filter((enemy) => enemy.hp > 0);
    enemyCount.textContent = String(livingEnemies.length);
    enemyList.innerHTML = state.enemies
      .map(
        (enemy) => `
          <li class="${enemy.hp <= 0 ? "enemy-list__defeated" : ""}">
            <span class="enemy-glyph enemy-glyph--${enemy.tag.toLowerCase()}" aria-hidden="true">${enemy.glyph}</span>
            <span class="enemy-copy">
              <strong>${enemy.name}</strong>
              <small>${enemy.role} · ${enemy.hp > 0 ? `${enemy.hp} / ${enemy.maxHp} HP` : "Defeated"}</small>
              <span class="enemy-health"><span style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></span></span>
            </span>
          </li>
        `,
      )
      .join("");
    battleLog.innerHTML = battleLogEntries
      .map((entry) => `<li>${entry}</li>`)
      .join("");
  }

  function setButtonDisabled(action: string, disabled: boolean): void {
    const button = root.querySelector<HTMLButtonElement>(
      `[data-action="${action}"]`,
    );
    if (button) {
      button.disabled = disabled;
    }
  }

  function formatPercent(value: number): string {
    return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
  }

  function handleTileClick(position: { x: number; y: number }): void {
    const playerAtTile = state.playerUnits.find(
      (unit) =>
        unit.hp > 0 &&
        unit.position.x === position.x &&
        unit.position.y === position.y,
    );
    const enemyAtTile = state.enemies.find(
      (enemy) =>
        enemy.hp > 0 &&
        enemy.position.x === position.x &&
        enemy.position.y === position.y,
    );

    if (mode === "move" && selectedUnitId) {
      try {
        const result = movePlayerUnit(state, chapterOne, selectedUnitId, position);
        state = result.state;
        mode = "inspect";
        selectedTargetId = null;
        message = `${selectedPlayer()?.name} moved ${result.movementCost} movement. They may still attack or wait.`;
        addLogEntry(message);
      } catch (error: unknown) {
        message =
          error instanceof Error ? `Cannot move: ${error.message}` : "Cannot move to that tile.";
      }
      render();
      return;
    }

    if (mode === "attack" && selectedUnitId) {
      if (!enemyAtTile || !getAttackableEnemies(state, selectedUnitId).some((enemy) => enemy.id === enemyAtTile.id)) {
        selectedTargetId = null;
        message = "Choose an enemy on a highlighted tile.";
        render();
        return;
      }
      selectedTargetId = enemyAtTile.id;
      message = `Forecast ready for ${enemyAtTile.name}. Confirm the attack to roll.`;
      render();
      return;
    }

    if (playerAtTile) {
      selectedUnitId = playerAtTile.id;
      selectedTargetId = null;
      mode = "inspect";
      message = playerAtTile.turnEnded
        ? `${playerAtTile.name} has finished this test turn.`
        : `${playerAtTile.name} is ready. Choose Move, Attack, or Wait.`;
    } else if (enemyAtTile) {
      message = `${enemyAtTile.name}: ${enemyAtTile.hp} / ${enemyAtTile.maxHp} HP. Select a player unit to act.`;
    } else if (mode === "inspect") {
      selectedUnitId = null;
      selectedTargetId = null;
      message = "Select a unit to inspect its movement and orders.";
    }
    render();
  }

  function runUiAction(action: string): void {
    const player = selectedPlayer();
    if (action === "next-phase") {
      if (state.victory) {
        return;
      }
      state = beginNextPlayerPhase(state);
      mode = "inspect";
      selectedTargetId = null;
      message = `Test turn ${state.turn} started. Enemies remain idle until AI is implemented.`;
      addLogEntry(message);
    } else if (action === "move" && player) {
      const reachable = getReachableTiles(state, chapterOne, player.id);
      if (reachable.length === 0) {
        mode = "inspect";
        message = `${player.name} has no legal destination within movement range.`;
      } else {
        mode = "move";
        selectedTargetId = null;
        message = `Choose a blue tile for ${player.name}.`;
      }
    } else if (action === "attack" && player?.basicAttack) {
      selectedTargetId = null;
      const targets = getAttackableEnemies(state, player.id);
      mode = "attack";
      message = targets.length
        ? `Choose a highlighted enemy for ${player.name}'s ${player.basicAttack.weaponName}.`
        : `${player.name} has no enemies in range. Move closer or choose another action.`;
    } else if (action === "wait" && player) {
      state = waitPlayerUnit(state, player.id);
      mode = "inspect";
      selectedTargetId = null;
      message = `${player.name} waits and ends their turn.`;
      addLogEntry(message);
    } else if (action === "cancel") {
      mode = "inspect";
      selectedTargetId = null;
      message = "Order cancelled.";
    } else if (action === "confirm-attack" && player && selectedTargetId) {
      const target = selectedEnemy();
      if (!target) {
        throw new Error("The selected target is no longer available.");
      }
      const result = resolvePlayerBasicAttack(
        state,
        chapterOne,
        player.id,
        target.id,
        { hit: Math.random(), critical: Math.random() },
      );
      state = result.state;
      mode = "inspect";
      selectedTargetId = null;
      message = result.hit
        ? `${player.name} ${result.critical ? "critically " : ""}hits ${target.name} for ${result.damage} damage${result.defeated ? " and defeats it" : ""}.`
        : `${player.name} misses ${target.name}.`;
      addLogEntry(message);
      if (state.victory) {
        message = "Victory! All enemies are defeated. Rewards and the full victory flow come later.";
        addLogEntry(message);
      }
    }
    render();
  }

  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const unitButton = event.target.closest<HTMLButtonElement>("[data-unit-id]");
    if (unitButton?.dataset.unitId) {
      selectedUnitId = unitButton.dataset.unitId;
      selectedTargetId = null;
      mode = "inspect";
      const player = selectedPlayer();
      message = player?.turnEnded
        ? `${player.name} has finished this test turn.`
        : `${player?.name ?? "Unit"} is ready. Choose Move, Attack, or Wait.`;
      render();
      return;
    }

    const actionButton = event.target.closest<HTMLButtonElement>("[data-action]");
    if (!actionButton?.dataset.action || actionButton.disabled) {
      return;
    }
    try {
      runUiAction(actionButton.dataset.action);
    } catch (error: unknown) {
      message =
        error instanceof Error ? error.message : "The action could not be completed.";
      render();
    }
  });

  render();
  void view
    .start()
    .then(() => {
      status.textContent = "Map ready — select a unit to begin.";
    })
    .catch((error: unknown) => {
      console.error("Unable to start the Chapter 1 map.", error);
      status.textContent =
        error instanceof Error
          ? `Map failed to load: ${error.message}`
          : "Map failed to load because of an unknown error.";
      status.classList.add("map-status--error");
    });
}
