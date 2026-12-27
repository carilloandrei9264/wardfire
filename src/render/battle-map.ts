import type {
  ChapterMap,
  EnemyTag,
  PlayerRace,
  TerrainCode,
  GridPosition,
} from "../engine/map";
import type { SliceEnemy, SlicePlayer } from "../engine/slice-battle";
import {
  getCameraOffset,
  getFitZoom,
  SOURCE_TILE_SIZE,
  stepZoom,
  zoomAtPoint,
  type CameraState,
  type ZoomLevel,
} from "./camera";
import { loadMapAssets, type MapAssets } from "./assets";
import { resolveEnemySprite } from "./enemy-sprite";

const TERRAIN_ASSETS: Record<TerrainCode, readonly string[]> = {
  ".": ["plain_grass_0", "plain_grass_1", "plain_grass_2"],
  F: ["forest_0", "forest_1", "forest_2"],
  R: ["rough_0", "rough_1", "rough_2"],
  f: ["fort_0", "fort_1", "fort_2"],
  "#": ["wall_0", "wall_1", "wall_2"],
  M: ["wall_0", "wall_1", "wall_2"],
  P: ["plain_grass_0", "plain_grass_1", "plain_grass_2"],
};

const PLAYER_COLORS: Record<PlayerRace, string> = {
  dwarf: "#73b7df",
  elf: "#6ac9a5",
  human: "#8db3ff",
  beastkin: "#e3a15f",
};

const ENEMY_COLORS: Record<EnemyTag, string> = {
  BEAST: "#a97543",
  SLIME: "#86bb61",
  PLANT: "#638c4a",
  INSECT: "#9a8250",
  ELEMENTAL: "#6d86c7",
  CONSTRUCT: "#858b91",
  HUMANOID: "#b38b67",
  UNDEAD: "#8b91a8",
  DEMON: "#a95d56",
  HOLY: "#d9c875",
  AQUATIC: "#64a9b9",
  FIRE: "#c76a45",
  DRAGON: "#7c8a57",
};

function isTerrainCode(code: string): code is TerrainCode {
  return Object.hasOwn(TERRAIN_ASSETS, code);
}

interface PointerDrag {
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
}

export interface BattleMapScene {
  playerUnits: readonly SlicePlayer[];
  enemies: readonly SliceEnemy[];
  selectedUnitId: string | null;
  selectedTargetId: string | null;
  selectedTargetPosition: GridPosition | null;
  movementTiles: readonly GridPosition[];
  attackTiles: readonly GridPosition[];
  threatTiles: readonly GridPosition[];
  fogTiles: readonly GridPosition[];
  chargeTiles: readonly GridPosition[];
  objectivePosition: GridPosition | null;
}

export class BattleMapView {
  private readonly context: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver;
  private readonly canvas: HTMLCanvasElement;
  private map: ChapterMap;
  private readonly onTileClick: (position: GridPosition) => void;
  private readonly onTileContextMenu: (position: GridPosition) => void;
  private readonly onTileHover: (position: GridPosition | null) => void;
  private readonly onZoomChange: (zoom: ZoomLevel) => void;
  private readonly reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private assets: MapAssets | null = null;
  private camera: CameraState = { zoom: 3, panX: 0, panY: 0 };
  private userAdjustedCamera = false;
  private viewportWidth = 0;
  private viewportHeight = 0;
  private pixelRatio = 1;
  private drag: PointerDrag | null = null;
  private overlayAnimationFrame: number | null = null;
  private overlayPulse = 0;
  private scene: BattleMapScene = {
    playerUnits: [],
    enemies: [],
    selectedUnitId: null,
    selectedTargetId: null,
    selectedTargetPosition: null,
    movementTiles: [],
    attackTiles: [],
    threatTiles: [],
    fogTiles: [],
    chargeTiles: [],
    objectivePosition: null,
  };

  constructor(
    canvas: HTMLCanvasElement,
    map: ChapterMap,
    onTileClick: (position: GridPosition) => void,
    onTileContextMenu: (position: GridPosition) => void,
    onTileHover: (position: GridPosition | null) => void,
    onZoomChange: (zoom: ZoomLevel) => void,
  ) {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("This browser could not create a 2D canvas context.");
    }

    this.canvas = canvas;
    this.context = context;
    this.map = map;
    this.onTileClick = onTileClick;
    this.onTileContextMenu = onTileContextMenu;
    this.onTileHover = onTileHover;
    this.onZoomChange = onZoomChange;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.installInputHandlers();
  }

  async start(): Promise<void> {
    this.assets = await loadMapAssets();
    this.resize();
  }

  setScene(scene: BattleMapScene): void {
    this.scene = scene;
    this.draw();
    this.updateOverlayAnimation();
  }

  setMap(map: ChapterMap): void {
    this.map = map;
    this.onTileHover(null);
    this.userAdjustedCamera = false;
    this.fitCameraToViewport();
    this.draw();
  }

  zoom(direction: -1 | 1, point?: { x: number; y: number }): void {
    const nextZoom = stepZoom(this.camera.zoom, direction);
    if (nextZoom === this.camera.zoom) {
      return;
    }
    this.setZoom(nextZoom, point ?? this.viewportCenter());
  }

  resetCamera(): void {
    this.userAdjustedCamera = false;
    this.fitCameraToViewport();
    this.draw();
  }

  getPositionAtClientPoint(clientX: number, clientY: number): GridPosition | null {
    const bounds = this.canvas.getBoundingClientRect();
    return this.getPositionAtPoint({
      x: clientX - bounds.left,
      y: clientY - bounds.top,
    });
  }

  private installInputHandlers(): void {
    this.canvas.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) {
        return;
      }
      this.drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        moved: false,
      };
      this.canvas.focus({ preventScroll: true });
      this.canvas.setPointerCapture(event.pointerId);
    });

    this.canvas.addEventListener("pointermove", (event) => {
      if (!this.drag) {
        const bounds = this.canvas.getBoundingClientRect();
        this.onTileHover(this.getPositionAtPoint({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        }));
        return;
      }
      if (this.drag.pointerId !== event.pointerId) return;
      if (
        !this.drag.moved &&
        Math.hypot(
          event.clientX - this.drag.startX,
          event.clientY - this.drag.startY,
        ) > 4
      ) {
        this.drag.moved = true;
      }
      if (!this.drag.moved) {
        return;
      }
      this.camera.panX += event.clientX - this.drag.x;
      this.camera.panY += event.clientY - this.drag.y;
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
      this.userAdjustedCamera = true;
      this.draw();
    });

    this.canvas.addEventListener("pointerup", (event) => {
      if (this.drag?.pointerId !== event.pointerId) {
        return;
      }
      const drag = this.drag;
      this.drag = null;
      if (!drag.moved) {
        const bounds = this.canvas.getBoundingClientRect();
        const position = this.getPositionAtPoint({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        });
        if (position) {
          this.onTileClick(position);
        }
      }
    });
    this.canvas.addEventListener("pointercancel", (event) => {
      if (this.drag?.pointerId === event.pointerId) {
        this.drag = null;
      }
    });
    this.canvas.addEventListener("pointerleave", () => {
      if (!this.drag) this.onTileHover(null);
    });

    this.canvas.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      const bounds = this.canvas.getBoundingClientRect();
      const position = this.getPositionAtPoint({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });
      if (position) {
        this.onTileContextMenu(position);
      }
    });

    this.canvas.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        const bounds = this.canvas.getBoundingClientRect();
        this.zoom(event.deltaY < 0 ? 1 : -1, {
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        });
      },
      { passive: false },
    );

    this.canvas.addEventListener("keydown", (event) => {
      const step = SOURCE_TILE_SIZE * this.camera.zoom;
      if (event.key === "ArrowLeft") {
        this.camera.panX += step;
      } else if (event.key === "ArrowRight") {
        this.camera.panX -= step;
      } else if (event.key === "ArrowUp") {
        this.camera.panY += step;
      } else if (event.key === "ArrowDown") {
        this.camera.panY -= step;
      } else if (event.key === "+" || event.key === "=") {
        this.zoom(1);
      } else if (event.key === "-") {
        this.zoom(-1);
      } else if (event.key === "0" || event.key === "Home") {
        this.resetCamera();
      } else {
        return;
      }
      this.userAdjustedCamera = true;
      event.preventDefault();
      this.draw();
    });
  }

  private resize(): void {
    const bounds = this.canvas.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }
    this.pixelRatio = Math.max(1, window.devicePixelRatio || 1);
    this.viewportWidth = bounds.width;
    this.viewportHeight = bounds.height;
    this.canvas.width = Math.round(bounds.width * this.pixelRatio);
    this.canvas.height = Math.round(bounds.height * this.pixelRatio);
    this.context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    if (!this.userAdjustedCamera) {
      this.fitCameraToViewport();
    }
    this.draw();
  }

  private fitCameraToViewport(): void {
    const zoom = getFitZoom(
      this.viewportWidth,
      this.viewportHeight,
      this.map.width,
      this.map.height,
    );
    const mapPixelWidth = this.map.width * SOURCE_TILE_SIZE * zoom;
    const mapPixelHeight = this.map.height * SOURCE_TILE_SIZE * zoom;
    this.camera = {
      zoom,
      panX: Math.min(0, (this.viewportWidth - mapPixelWidth) / 2),
      panY: Math.min(0, (this.viewportHeight - mapPixelHeight) / 2),
    };
    this.onZoomChange(zoom);
  }

  private setZoom(zoom: ZoomLevel, point: { x: number; y: number }): void {
    this.userAdjustedCamera = true;
    this.camera = zoomAtPoint(
      this.camera,
      zoom,
      point,
      this.viewportWidth,
      this.viewportHeight,
      this.map.width,
      this.map.height,
    );
    this.onZoomChange(zoom);
    this.draw();
  }

  private viewportCenter(): { x: number; y: number } {
    return { x: this.viewportWidth / 2, y: this.viewportHeight / 2 };
  }

  private getPositionAtPoint(point: { x: number; y: number }): GridPosition | null {
    const tileSize = SOURCE_TILE_SIZE * this.camera.zoom;
    const offset = getCameraOffset(
      this.viewportWidth,
      this.viewportHeight,
      this.map.width,
      this.map.height,
      this.camera.zoom,
      this.camera.panX,
      this.camera.panY,
    );
    const x = Math.floor((point.x - offset.x) / tileSize);
    const y = Math.floor((point.y - offset.y) / tileSize);
    if (x < 0 || x >= this.map.width || y < 0 || y >= this.map.height) {
      return null;
    }
    return { x, y };
  }

  private draw(): void {
    if (!this.assets || this.viewportWidth <= 0 || this.viewportHeight <= 0) {
      return;
    }

    const { tiles, overlays } = this.assets;
    const tileSize = SOURCE_TILE_SIZE * this.camera.zoom;
    const offset = getCameraOffset(
      this.viewportWidth,
      this.viewportHeight,
      this.map.width,
      this.map.height,
      this.camera.zoom,
      this.camera.panX,
      this.camera.panY,
    );

    this.context.clearRect(0, 0, this.viewportWidth, this.viewportHeight);
    this.context.fillStyle = "#18231e";
    this.context.fillRect(0, 0, this.viewportWidth, this.viewportHeight);
    this.context.imageSmoothingEnabled = false;

    for (let y = 0; y < this.map.height; y += 1) {
      const row = this.map.grid[y];
      if (!row) {
        throw new Error(`Map "${this.map.id}" is missing row ${y}.`);
      }
      for (let x = 0; x < this.map.width; x += 1) {
        const code = row[x];
        if (!code || !isTerrainCode(code)) {
          throw new Error(`Map "${this.map.id}" has invalid terrain at ${x},${y}.`);
        }
        const variants = TERRAIN_ASSETS[code];
        const variant = variants[(x * 7 + y * 3) % variants.length];
        const image = tiles.get(variant);
        if (!image) {
          throw new Error(`Missing terrain art asset "${variant}".`);
        }
        const left = offset.x + x * tileSize;
        const top = offset.y + y * tileSize;
        this.context.drawImage(image, left, top, tileSize, tileSize);
        if (code === "M") {
          const centerX = left + tileSize * 0.5;
          const baseY = top + tileSize * 0.82;
          this.context.fillStyle = "#6f7471";
          this.context.beginPath();
          this.context.moveTo(centerX, top + tileSize * 0.12);
          this.context.lineTo(left + tileSize * 0.9, baseY);
          this.context.lineTo(left + tileSize * 0.1, baseY);
          this.context.closePath();
          this.context.fill();
          this.context.fillStyle = "#c3cbc6";
          this.context.beginPath();
          this.context.moveTo(centerX, top + tileSize * 0.12);
          this.context.lineTo(left + tileSize * 0.58, top + tileSize * 0.48);
          this.context.lineTo(left + tileSize * 0.42, top + tileSize * 0.38);
          this.context.closePath();
          this.context.fill();
        }
        if (code === "P") {
          this.context.drawImage(
            overlays.deployment,
            left,
            top,
            tileSize,
            tileSize,
          );
        }
      }
    }

    this.drawFog(offset.x, offset.y, tileSize);
    this.drawOverlays(offset.x, offset.y, tileSize);
    this.drawGrid(offset.x, offset.y, tileSize);
    this.drawPlayers(offset.x, offset.y, tileSize);
    this.drawEnemies(offset.x, offset.y, tileSize);
    this.drawObjective(offset.x, offset.y, tileSize);
    this.drawCharges(offset.x, offset.y, tileSize);
  }

  private drawFog(offsetX: number, offsetY: number, tileSize: number): void {
    this.context.save();
    this.context.fillStyle = "rgba(5, 9, 8, 0.72)";
    for (const tile of this.scene.fogTiles) {
      this.context.fillRect(
        offsetX + tile.x * tileSize,
        offsetY + tile.y * tileSize,
        tileSize,
        tileSize,
      );
    }
    this.context.restore();
  }

  private drawObjective(offsetX: number, offsetY: number, tileSize: number): void {
    const position = this.scene.objectivePosition;
    if (!position) {
      return;
    }
    const left = offsetX + position.x * tileSize;
    const top = offsetY + position.y * tileSize;
    this.context.save();
    this.context.fillStyle = "rgba(244, 198, 92, 0.32)";
    this.context.strokeStyle = "#f4c65c";
    this.context.lineWidth = Math.max(2, this.camera.zoom);
    this.context.fillRect(left, top, tileSize, tileSize);
    this.context.strokeRect(left + 2, top + 2, tileSize - 4, tileSize - 4);
    this.context.fillStyle = "#fff2be";
    this.context.font = `700 ${Math.max(9, tileSize * 0.4)}px system-ui, sans-serif`;
    this.context.textAlign = "center";
    this.context.textBaseline = "middle";
    this.context.fillText("S", left + tileSize / 2, top + tileSize / 2);
    this.context.restore();
  }

  private drawCharges(offsetX: number, offsetY: number, tileSize: number): void {
    this.context.save();
    this.context.strokeStyle = "#ffb54d";
    this.context.fillStyle = `rgba(255, 139, 43, ${0.14 + this.overlayPulse * 0.1})`;
    this.context.lineWidth = Math.max(1, this.camera.zoom);
    for (const tile of this.scene.chargeTiles) {
      const left = offsetX + tile.x * tileSize;
      const top = offsetY + tile.y * tileSize;
      this.context.fillRect(left, top, tileSize, tileSize);
      this.context.strokeRect(left + 1, top + 1, tileSize - 2, tileSize - 2);
      for (let shift = -tileSize; shift < tileSize * 2; shift += tileSize / 3) {
        this.context.beginPath();
        this.context.moveTo(left + shift, top + tileSize);
        this.context.lineTo(left + shift + tileSize, top);
        this.context.stroke();
      }
    }
    this.context.restore();
  }

  private updateOverlayAnimation(): void {
    const hasOverlays =
      this.scene.movementTiles.length > 0 ||
      this.scene.attackTiles.length > 0 ||
      this.scene.threatTiles.length > 0 ||
      this.scene.chargeTiles.length > 0;
    if (hasOverlays && !this.reduceMotion && this.overlayAnimationFrame === null) {
      this.overlayAnimationFrame = window.requestAnimationFrame(this.animateOverlays);
    } else if (!hasOverlays && this.overlayAnimationFrame !== null) {
      window.cancelAnimationFrame(this.overlayAnimationFrame);
      this.overlayAnimationFrame = null;
      this.overlayPulse = 0;
      this.draw();
    }
  }

  private animateOverlays = (time: number): void => {
    this.overlayAnimationFrame = null;
    if (
      this.scene.movementTiles.length === 0 &&
      this.scene.attackTiles.length === 0 &&
      this.scene.threatTiles.length === 0 &&
      this.scene.chargeTiles.length === 0
    ) {
      return;
    }
    this.overlayPulse = 0.65 + Math.sin(time / 420) * 0.2;
    this.draw();
    this.overlayAnimationFrame = window.requestAnimationFrame(this.animateOverlays);
  };

  private drawOverlays(offsetX: number, offsetY: number, tileSize: number): void {
    if (!this.assets) {
      return;
    }
    const drawOverlay = (position: GridPosition, image: HTMLImageElement) => {
      this.context.drawImage(
        image,
        offsetX + position.x * tileSize,
        offsetY + position.y * tileSize,
        tileSize,
        tileSize,
      );
    };

    this.context.save();
    this.context.globalAlpha = 0.18 + this.overlayPulse * 0.16;
    this.context.fillStyle = "#ef6157";
    this.context.strokeStyle = "#ff8775";
    this.context.lineWidth = Math.max(2, this.camera.zoom);
    for (const tile of this.scene.threatTiles) {
      const left = offsetX + tile.x * tileSize;
      const top = offsetY + tile.y * tileSize;
      this.context.fillRect(left, top, tileSize, tileSize);
      this.context.strokeRect(left + 1, top + 1, tileSize - 2, tileSize - 2);
    }
    this.context.restore();

    this.context.save();
    this.context.globalAlpha = 0.72 + this.overlayPulse * 0.2;
    const movementTileKeys = new Set(
      this.scene.movementTiles.map((tile) => `${tile.x},${tile.y}`),
    );
    for (const tile of this.scene.attackTiles) {
      if (!movementTileKeys.has(`${tile.x},${tile.y}`)) {
        drawOverlay(tile, this.assets.overlays.attack);
      }
    }
    for (const tile of this.scene.movementTiles) {
      drawOverlay(tile, this.assets.overlays.movement);
    }
    this.context.restore();
    if (this.scene.selectedUnitId) {
      const selectedUnit = this.scene.playerUnits.find(
        (unit) => unit.id === this.scene.selectedUnitId,
      );
      if (selectedUnit) {
        drawOverlay(selectedUnit.position, this.assets.overlays.selected);
      }
    }
    if (this.scene.selectedTargetId) {
      if (this.scene.selectedTargetPosition) {
        drawOverlay(this.scene.selectedTargetPosition, this.assets.overlays.selected);
      }
    }
  }

  private drawGrid(offsetX: number, offsetY: number, tileSize: number): void {
    this.context.beginPath();
    this.context.strokeStyle = "rgba(12, 21, 17, 0.62)";
    this.context.lineWidth = Math.max(1, this.camera.zoom / 2);
    for (let x = 0; x <= this.map.width; x += 1) {
      const screenX = offsetX + x * tileSize;
      this.context.moveTo(screenX, offsetY);
      this.context.lineTo(screenX, offsetY + this.map.height * tileSize);
    }
    for (let y = 0; y <= this.map.height; y += 1) {
      const screenY = offsetY + y * tileSize;
      this.context.moveTo(offsetX, screenY);
      this.context.lineTo(offsetX + this.map.width * tileSize, screenY);
    }
    this.context.stroke();
  }

  private drawPlayers(offsetX: number, offsetY: number, tileSize: number): void {
    if (!this.assets) {
      return;
    }
    for (const unit of this.scene.playerUnits) {
      if (unit.defeated) {
        continue;
      }
      const left = offsetX + unit.position.x * tileSize;
      const top = offsetY + unit.position.y * tileSize;
      if (unit.hp <= 0) {
        this.drawFallenMarker(left, top, tileSize, unit.fallCountdown ?? 0);
        continue;
      }
      const color = PLAYER_COLORS[unit.race];
      const sprite = this.assets.playerSprites[unit.race];

      this.context.fillStyle = color;
      this.context.beginPath();
      this.context.ellipse(
        left + tileSize / 2,
        top + tileSize * 0.83,
        tileSize * 0.34,
        tileSize * 0.11,
        0,
        0,
        Math.PI * 2,
      );
      this.context.fill();
      this.context.drawImage(
        sprite,
        left + tileSize * 0.16,
        top + tileSize * 0.12,
        tileSize * 0.68,
        tileSize * 0.68,
      );
      this.context.strokeStyle = color;
      this.context.lineWidth = Math.max(1, this.camera.zoom);
      this.context.strokeRect(
        left + tileSize * 0.08,
        top + tileSize * 0.08,
        tileSize * 0.84,
        tileSize * 0.84,
      );
      this.drawFacingIndicator(unit.facing, left + tileSize / 2, top + tileSize * 0.82, tileSize);
      this.drawHealthBar(
        left + tileSize * 0.18,
        top + tileSize * 0.9,
        tileSize * 0.64,
        unit.hp / unit.maxHp,
        "#71d4a0",
      );
    }
  }

  private drawFallenMarker(
    left: number,
    top: number,
    tileSize: number,
    countdown: number,
  ): void {
    const centerX = left + tileSize / 2;
    const centerY = top + tileSize / 2;
    this.context.fillStyle = "rgba(30, 18, 19, 0.9)";
    this.context.beginPath();
    this.context.arc(centerX, centerY, tileSize * 0.34, 0, Math.PI * 2);
    this.context.fill();
    this.context.strokeStyle = "#e08a75";
    this.context.lineWidth = Math.max(2, this.camera.zoom);
    this.context.beginPath();
    this.context.moveTo(centerX - tileSize * 0.16, centerY - tileSize * 0.16);
    this.context.lineTo(centerX + tileSize * 0.16, centerY + tileSize * 0.16);
    this.context.moveTo(centerX + tileSize * 0.16, centerY - tileSize * 0.16);
    this.context.lineTo(centerX - tileSize * 0.16, centerY + tileSize * 0.16);
    this.context.stroke();
    this.context.fillStyle = "#fff2df";
    this.context.font = `700 ${Math.max(9, tileSize * 0.25)}px system-ui, sans-serif`;
    this.context.textAlign = "center";
    this.context.textBaseline = "bottom";
    this.context.fillText(String(countdown), centerX, top + tileSize * 0.18);
  }

  private drawEnemies(offsetX: number, offsetY: number, tileSize: number): void {
    for (const enemy of this.scene.enemies) {
      if (enemy.hp <= 0) {
        continue;
      }
      const left = offsetX + enemy.position.x * tileSize;
      const top = offsetY + enemy.position.y * tileSize;
      const inset = tileSize * 0.16;
      const size = tileSize - inset * 2;
      const sprite = this.assets
        ? resolveEnemySprite(enemy, this.assets.enemySprites)
        : undefined;

      this.context.fillStyle = ENEMY_COLORS[enemy.tag];
      this.context.beginPath();
      this.context.ellipse(
        left + tileSize / 2,
        top + tileSize * 0.84,
        tileSize * (enemy.rank === "boss" ? 0.42 : enemy.rank === "mini-boss" ? 0.38 : 0.34),
        tileSize * 0.12,
        0,
        0,
        Math.PI * 2,
      );
      this.context.fill();

      if (sprite) {
        const spriteScale = enemy.rank === "boss"
          ? 0.96
          : enemy.rank === "mini-boss"
            ? 0.86
            : 0.68;
        const spriteSize = tileSize * spriteScale;
        this.context.drawImage(
          sprite,
          left + (tileSize - spriteSize) / 2,
          top + (tileSize - spriteSize) * 0.72,
          spriteSize,
          spriteSize,
        );
      } else {
        this.context.fillStyle = ENEMY_COLORS[enemy.tag];
        this.context.fillRect(left + inset, top + inset, size, size);
        this.context.strokeStyle = "#38251b";
        this.context.lineWidth = Math.max(2, this.camera.zoom);
        this.context.strokeRect(left + inset, top + inset, size, size);
        this.context.fillStyle = "#fff8e9";
        this.context.font = `700 ${Math.max(9, tileSize * 0.4)}px system-ui, sans-serif`;
        this.context.textAlign = "center";
        this.context.textBaseline = "middle";
        this.context.fillText(
          enemy.glyph,
          left + tileSize / 2,
          top + tileSize / 2,
        );
      }
      if (enemy.rank === "elite" || enemy.rank === "mini-boss" || enemy.rank === "boss") {
        const ringColor = enemy.rank === "elite" ? "#df826e" : "#d8b85b";
        this.context.strokeStyle = ringColor;
        this.context.lineWidth = enemy.rank === "elite" ? Math.max(2, this.camera.zoom) : Math.max(3, this.camera.zoom * 1.5);
        this.context.beginPath();
        this.context.ellipse(
          left + tileSize / 2,
          top + tileSize * 0.84,
          tileSize * 0.38,
          tileSize * 0.12,
          0,
          0,
          Math.PI * 2,
        );
        this.context.stroke();
        if (enemy.rank === "elite") {
          this.context.lineWidth = Math.max(1, this.camera.zoom * 0.5);
          this.context.beginPath();
          this.context.ellipse(
            left + tileSize / 2,
            top + tileSize * 0.84,
            tileSize * 0.31,
            tileSize * 0.09,
            0,
            0,
            Math.PI * 2,
          );
          this.context.stroke();
        }
      }
      this.drawFacingIndicator(enemy.facing, left + tileSize / 2, top + tileSize * 0.82, tileSize);
      this.drawHealthBar(
        left + tileSize * 0.18,
        top + tileSize * 0.9,
        tileSize * 0.64,
        enemy.hp / enemy.maxHp,
        "#df826e",
      );
    }
  }

  private drawFacingIndicator(
    facing: SlicePlayer["facing"],
    centerX: number,
    centerY: number,
    tileSize: number,
  ): void {
    const rotations: Record<SlicePlayer["facing"], number> = {
      north: 0,
      east: Math.PI / 2,
      south: Math.PI,
      west: -Math.PI / 2,
    };
    const size = Math.max(3, tileSize * 0.075);
    this.context.save();
    this.context.translate(centerX, centerY);
    this.context.rotate(rotations[facing]);
    this.context.fillStyle = "#f4f3d9";
    this.context.strokeStyle = "rgba(12, 21, 17, 0.9)";
    this.context.lineWidth = Math.max(1, this.camera.zoom * 0.6);
    this.context.beginPath();
    this.context.moveTo(0, -size);
    this.context.lineTo(size * 0.72, size * 0.65);
    this.context.lineTo(0, size * 0.25);
    this.context.lineTo(-size * 0.72, size * 0.65);
    this.context.closePath();
    this.context.fill();
    this.context.stroke();
    this.context.restore();
  }

  private drawHealthBar(
    left: number,
    top: number,
    width: number,
    fraction: number,
    fill: string,
  ): void {
    const height = Math.max(2, this.camera.zoom);
    this.context.fillStyle = "#132018";
    this.context.fillRect(left, top, width, height);
    this.context.fillStyle = fill;
    this.context.fillRect(left, top, width * Math.max(0, fraction), height);
  }
}
