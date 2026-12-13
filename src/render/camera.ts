export type ZoomLevel = 1 | 2 | 3 | 4 | 5;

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

export function getCameraOffset(
  viewportWidth: number,
  viewportHeight: number,
  mapWidth: number,
  mapHeight: number,
  zoom: ZoomLevel,
  panX: number,
  panY: number,
): ScreenPoint {
  const tileSize = SOURCE_TILE_SIZE * zoom;
  const mapPixelWidth = mapWidth * tileSize;
  const mapPixelHeight = mapHeight * tileSize;

  return {
    x:
      mapPixelWidth <= viewportWidth
        ? (viewportWidth - mapPixelWidth) / 2
        : Math.min(0, Math.max(viewportWidth - mapPixelWidth, panX)),
    y:
      mapPixelHeight <= viewportHeight
        ? (viewportHeight - mapPixelHeight) / 2
        : Math.min(0, Math.max(viewportHeight - mapPixelHeight, panY)),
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
  );
  const mapX = (point.x - oldOffset.x) / oldTileSize;
  const mapY = (point.y - oldOffset.y) / oldTileSize;
  const centeredX = Math.max(
    0,
    (viewportWidth - mapWidth * newTileSize) / 2,
  );
  const centeredY = Math.max(
    0,
    (viewportHeight - mapHeight * newTileSize) / 2,
  );

  return {
    zoom: nextZoom,
    panX: point.x - mapX * newTileSize - centeredX,
    panY: point.y - mapY * newTileSize - centeredY,
  };
}

export function stepZoom(current: ZoomLevel, direction: -1 | 1): ZoomLevel {
  const levels: readonly ZoomLevel[] = [1, 2, 3, 4, 5];
  const index = levels.indexOf(current);
  return levels[Math.max(0, Math.min(levels.length - 1, index + direction))] ?? current;
}
