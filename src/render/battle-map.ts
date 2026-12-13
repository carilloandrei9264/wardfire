import type {
  ChapterMap,
  EnemyTag,
  PlayerRace,
  TerrainCode,
} from "../engine/map";
import {
  getCameraOffset,
  SOURCE_TILE_SIZE,
  stepZoom,
  zoomAtPoint,
  type CameraState,
  type ZoomLevel,
} from "./camera";
import { loadMapAssets, type MapAssets } from "./assets";

const TERRAIN_ASSETS: Record<TerrainCode, readonly string[]> = {
  ".": ["plain_grass_0", "plain_grass_1", "plain_grass_2"],
  F: ["forest_0", "forest_1", "forest_2"],
  R: ["rough_0", "rough_1", "rough_2"],
  f: ["fort_0", "fort_1", "fort_2"],
  "#": ["wall_0", "wall_1", "wall_2"],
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
};

function isTerrainCode(code: string): code is TerrainCode {
  return Object.hasOwn(TERRAIN_ASSETS, code);
}

interface PointerDrag {
  pointerId: number;
  x: number;
  y: number;
}

export class BattleMapView {
  private readonly context: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver;
  private readonly canvas: HTMLCanvasElement;
  private readonly map: ChapterMap;
  private readonly onZoomChange: (zoom: ZoomLevel) => void;
  private assets: MapAssets | null = null;
  private camera: CameraState = { zoom: 3, panX: 0, panY: 0 };
  private viewportWidth = 0;
  private viewportHeight = 0;
  private pixelRatio = 1;
  private drag: PointerDrag | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    map: ChapterMap,
    onZoomChange: (zoom: ZoomLevel) => void,
  ) {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("This browser could not create a 2D canvas context.");
    }

    this.canvas = canvas;
    this.context = context;
    this.map = map;
    this.onZoomChange = onZoomChange;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.installInputHandlers();
  }

  async start(): Promise<void> {
    this.assets = await loadMapAssets();
    this.resize();
  }

  zoom(direction: -1 | 1, point?: { x: number; y: number }): void {
    const nextZoom = stepZoom(this.camera.zoom, direction);
    if (nextZoom === this.camera.zoom) {
      return;
    }
    this.setZoom(nextZoom, point ?? this.viewportCenter());
  }

  resetCamera(): void {
    this.camera = { zoom: 3, panX: 0, panY: 0 };
    this.onZoomChange(this.camera.zoom);
    this.draw();
  }

  private installInputHandlers(): void {
    this.canvas.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) {
        return;
      }
      this.drag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
      };
      this.canvas.focus({ preventScroll: true });
      this.canvas.setPointerCapture(event.pointerId);
    });

    this.canvas.addEventListener("pointermove", (event) => {
      if (!this.drag || this.drag.pointerId !== event.pointerId) {
        return;
      }
      this.camera.panX += event.clientX - this.drag.x;
      this.camera.panY += event.clientY - this.drag.y;
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
      this.draw();
    });

    const finishDrag = (event: PointerEvent) => {
      if (this.drag?.pointerId === event.pointerId) {
        this.drag = null;
      }
    };
    this.canvas.addEventListener("pointerup", finishDrag);
    this.canvas.addEventListener("pointercancel", finishDrag);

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
    this.draw();
  }

  private setZoom(zoom: ZoomLevel, point: { x: number; y: number }): void {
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

  private draw(): void {
    if (!this.assets || this.viewportWidth <= 0 || this.viewportHeight <= 0) {
      return;
    }

    const { tiles, deploymentOverlay } = this.assets;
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
        if (code === "P") {
          this.context.drawImage(
            deploymentOverlay,
            left,
            top,
            tileSize,
            tileSize,
          );
        }
      }
    }

    this.drawGrid(offset.x, offset.y, tileSize);
    this.drawPlayers(offset.x, offset.y, tileSize);
    this.drawEnemies(offset.x, offset.y, tileSize);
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
    for (const unit of this.map.playerUnits) {
      const left = offsetX + unit.position.x * tileSize;
      const top = offsetY + unit.position.y * tileSize;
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
    }
  }

  private drawEnemies(offsetX: number, offsetY: number, tileSize: number): void {
    for (const enemy of this.map.enemies) {
      const left = offsetX + enemy.position.x * tileSize;
      const top = offsetY + enemy.position.y * tileSize;
      const inset = tileSize * 0.16;
      const size = tileSize - inset * 2;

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
  }
}
