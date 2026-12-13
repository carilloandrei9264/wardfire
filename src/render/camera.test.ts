import { describe, expect, it } from "vitest";
import {
  getCameraOffset,
  stepZoom,
  zoomAtPoint,
  type CameraState,
} from "./camera";

describe("map camera", () => {
  it("centers a map that fits and clamps a map that overflows", () => {
    expect(getCameraOffset(800, 600, 12, 9, 3, 0, 0)).toEqual({
      x: 112,
      y: 84,
    });
    expect(getCameraOffset(300, 240, 12, 9, 3, -900, -900)).toEqual({
      x: -276,
      y: -192,
    });
  });

  it("keeps the pointed-to map location stable when zooming in", () => {
    const point = { x: 170, y: 100 };
    const camera: CameraState = { zoom: 2, panX: -45, panY: -30 };
    const before = getCameraOffset(300, 240, 12, 9, camera.zoom, camera.panX, camera.panY);
    const worldPoint = {
      x: (point.x - before.x) / 32,
      y: (point.y - before.y) / 32,
    };
    const zoomed = zoomAtPoint(camera, 3, point, 300, 240, 12, 9);
    const after = getCameraOffset(
      300,
      240,
      12,
      9,
      zoomed.zoom,
      zoomed.panX,
      zoomed.panY,
    );

    expect((point.x - after.x) / 48).toBeCloseTo(worldPoint.x);
    expect((point.y - after.y) / 48).toBeCloseTo(worldPoint.y);
  });

  it("keeps zoom within the 1x to 5x range", () => {
    expect(stepZoom(1, -1)).toBe(1);
    expect(stepZoom(4, 1)).toBe(5);
    expect(stepZoom(5, 1)).toBe(5);
    expect(stepZoom(2, -1)).toBe(1);
  });
});
