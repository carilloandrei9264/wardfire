import chapterOneData from "./data/ch01.json";
import { parseChapterMap } from "./engine/map";
import { BattleMapView } from "./render/battle-map";
import type { ZoomLevel } from "./render/camera";

const chapterOne = parseChapterMap(chapterOneData);

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div>
          <a class="wordmark" href="/" aria-label="Wardfire home">WARDFIRE</a>
          <span class="prototype-tag">PROTOTYPE · M0</span>
        </div>
        <div class="chapter-heading">
          <p class="eyebrow">CHAPTER 01</p>
          <h1>${chapterOne.title}</h1>
        </div>
        <div class="topbar-status"><span class="status-dot"></span> MAP PREVIEW</div>
      </header>

      <section class="battle-heading" aria-label="Battle overview">
        <div>
          <p class="eyebrow">WHISPERING FOREST</p>
          <h2>First steps on the road</h2>
        </div>
        <p class="objective"><span aria-hidden="true">◆</span> ${chapterOne.objective}</p>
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
          <ul class="unit-list">
            ${chapterOne.playerUnits
              .map(
                (unit) => `
                  <li class="unit-card">
                    <span class="unit-marker unit-marker--${unit.race}" aria-hidden="true"></span>
                    <span class="unit-copy">
                      <strong>${unit.name}</strong>
                      <span>${unit.race} · ${unit.className}</span>
                    </span>
                    <span class="level">Lv ${unit.level}</span>
                  </li>
                `,
              )
              .join("")}
          </ul>
          <div class="panel-note">
            <span class="note-icon" aria-hidden="true">✦</span>
            <p>Four recruits, one road, and a forest that has gone quiet.</p>
          </div>
        </aside>

        <section class="map-panel" aria-label="Tactical map preview">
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
              aria-label="Chapter 1 map showing terrain, eight deployment spaces, four player units, and six enemies. Drag to pan; use the mouse wheel to zoom."
            ></canvas>
            <div class="map-compass" aria-hidden="true"><span>N</span><i></i></div>
          </div>
          <div class="map-footer">
                <span data-map-status role="status" aria-live="polite">Loading map artwork…</span>
            <span>Drag to pan <b>·</b> Wheel to zoom <b>·</b> 1×–3×</span>
          </div>
        </section>

        <aside class="panel field-panel">
          <div class="panel-title">
            <div>
              <p class="eyebrow">HOSTILES</p>
              <h2>On the trail</h2>
            </div>
            <span class="count-pill count-pill--enemy">${chapterOne.enemies.length}</span>
          </div>
          <ul class="enemy-list">
            ${chapterOne.enemies
              .map(
                (enemy) => `
                  <li>
                    <span class="enemy-glyph enemy-glyph--${enemy.tag.toLowerCase()}" aria-hidden="true">${enemy.glyph}</span>
                    <span>
                      <strong>${enemy.name}</strong>
                      <small>${enemy.role} · ${enemy.ai}</small>
                    </span>
                  </li>
                `,
              )
              .join("")}
          </ul>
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

      <footer class="page-footer">
        <span>WARD FIRE · THE FIRST BATTLE PROTOTYPE</span>
        <span>DESIGN VALUES ARE PROVISIONAL FOR SLICE 1</span>
      </footer>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>("[data-battle-map]");
  const status = root.querySelector<HTMLElement>("[data-map-status]");
  const zoomLevel = root.querySelector<HTMLElement>("[data-zoom-level]");
  const zoomOut = root.querySelector<HTMLButtonElement>('[data-camera="out"]');
  const zoomIn = root.querySelector<HTMLButtonElement>('[data-camera="in"]');
  const reset = root.querySelector<HTMLButtonElement>('[data-camera="reset"]');

  if (!canvas || !status || !zoomLevel || !zoomOut || !zoomIn || !reset) {
    throw new Error("The battle map interface is missing a required element.");
  }

  const view = new BattleMapView(canvas, chapterOne, (zoom: ZoomLevel) => {
    zoomLevel.textContent = `${zoom}×`;
  });
  zoomOut.addEventListener("click", () => view.zoom(-1));
  zoomIn.addEventListener("click", () => view.zoom(1));
  reset.addEventListener("click", () => view.resetCamera());
  void view
    .start()
    .then(() => {
      status.textContent = "Map ready — focus the map and use arrow keys to pan.";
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
