export type ZoomLevel =
  | 0.5
  | 0.75
  | 0.875
  | 1
  | 1.25
  | 1.5
  | 2
  | 2.25
  | 2.5
  | 3
  | 3.5
  | 4
  | 5;

const ZOOM_LEVELS: readonly ZoomLevel[] = [
  0.5,
  0.75,
  0.875,
  1,
  1.25,
  1.5,
  2,
  2.25,
  2.5,
  3,
  3.5,
  4,
  5,
];

export interface CameraState {
  zoom: ZoomLevel;
  panX: number;
  panY: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

export const SOURCE_TILE_SIZE = 16;

export function getFitZoom(
  viewportWidth: number,
  viewportHeight: number,
  mapWidth: number,
  mapHeight: number,
): ZoomLevel {
  const maximumFit = Math.min(
    viewportWidth / (mapWidth * SOURCE_TILE_SIZE),
    viewportHeight / (mapHeight * SOURCE_TILE_SIZE),
  );
  let fitZoom: ZoomLevel = ZOOM_LEVELS[0] ?? 0.5;
  for (const zoom of ZOOM_LEVELS) {
    if (zoom > maximumFit) break;
    fitZoom = zoom;
  }
  return fitZoom;
}

export function getCameraOffset(
  viewportWidth: number,
  viewportHeight: number,
  mapWidth: number,
  mapHeight: number,
  zoom: ZoomLevel,
  panX: number,
  panY: number,
  allowSmallMapPan = false,
): ScreenPoint {
  const tileSize = SOURCE_TILE_SIZE * zoom;
  const mapPixelWidth = mapWidth * tileSize;
  const mapPixelHeight = mapHeight * tileSize;
  const horizontalRange = viewportWidth - mapPixelWidth;
  const verticalRange = viewportHeight - mapPixelHeight;

  return {
    x: mapPixelWidth <= viewportWidth && !allowSmallMapPan
      ? horizontalRange / 2
      : Math.min(Math.max(0, horizontalRange), Math.max(Math.min(0, horizontalRange), panX)),
    y: mapPixelHeight <= viewportHeight && !allowSmallMapPan
      ? verticalRange / 2
      : Math.min(Math.max(0, verticalRange), Math.max(Math.min(0, verticalRange), panY)),
  };
}

export function centerCameraOn(
  camera: CameraState,
  position: ScreenPoint,
  viewportWidth: number,
  viewportHeight: number,
): CameraState {
  const tileSize = SOURCE_TILE_SIZE * camera.zoom;
  return {
    ...camera,
    panX: viewportWidth / 2 - (position.x + 0.5) * tileSize,
    panY: viewportHeight / 2 - (position.y + 0.5) * tileSize,
  };
}

export function zoomAtPoint(
  camera: CameraState,
  nextZoom: ZoomLevel,
  point: ScreenPoint,
  viewportWidth: number,
  viewportHeight: number,
  mapWidth: number,
  mapHeight: number,
  allowSmallMapPan = false,
): CameraState {
  const oldTileSize = SOURCE_TILE_SIZE * camera.zoom;
  const newTileSize = SOURCE_TILE_SIZE * nextZoom;
  const oldOffset = getCameraOffset(
    viewportWidth,
    viewportHeight,
    mapWidth,
    mapHeight,
    camera.zoom,
    camera.panX,
    camera.panY,
    allowSmallMapPan,
  );
  const mapX = (point.x - oldOffset.x) / oldTileSize;
  const mapY = (point.y - oldOffset.y) / oldTileSize;
  const centeredX = allowSmallMapPan
    ? 0
    : Math.max(0, (viewportWidth - mapWidth * newTileSize) / 2);
  const centeredY = allowSmallMapPan
    ? 0
    : Math.max(0, (viewportHeight - mapHeight * newTileSize) / 2);

  return {
    zoom: nextZoom,
    panX: point.x - mapX * newTileSize - centeredX,
    panY: point.y - mapY * newTileSize - centeredY,
  };
}

export function stepZoom(current: ZoomLevel, direction: -1 | 1): ZoomLevel {
  const index = ZOOM_LEVELS.indexOf(current);
  return ZOOM_LEVELS[Math.max(0, Math.min(ZOOM_LEVELS.length - 1, index + direction))] ?? current;
}
