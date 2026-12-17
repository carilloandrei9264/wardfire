import deploymentOverlayUrl from "/assets/arts/terrain-art/overlays/deploy.png?url";
import moveOverlayUrl from "/assets/arts/terrain-art/overlays/move.png?url";
import attackOverlayUrl from "/assets/arts/terrain-art/overlays/attack.png?url";
import selectedOverlayUrl from "/assets/arts/terrain-art/overlays/selected.png?url";
import beastkinSpriteUrl from "/assets/arts/character-art/sprites/beastkin.png?url";
import dwarfSpriteUrl from "/assets/arts/character-art/sprites/dwarf.png?url";
import elfSpriteUrl from "/assets/arts/character-art/sprites/elf.png?url";
import humanSpriteUrl from "/assets/arts/character-art/sprites/human.png?url";
import beastkinPreviewUrl from "/assets/arts/character-art/sprites/x4/beastkin.png?url";
import dwarfPreviewUrl from "/assets/arts/character-art/sprites/x4/dwarf.png?url";
import elfPreviewUrl from "/assets/arts/character-art/sprites/x4/elf.png?url";
import humanPreviewUrl from "/assets/arts/character-art/sprites/x4/human.png?url";
import type { PlayerClassId, PlayerRaceId } from "../engine/character-catalog";
import type { PlayerRace } from "../engine/map";

const characterPreviewUrls: Record<PlayerRaceId, string> = {
  human: humanPreviewUrl,
  elf: elfPreviewUrl,
  dwarf: dwarfPreviewUrl,
  beastkin: beastkinPreviewUrl,
};

const classEmblemUrls = import.meta.glob<string>(
  "/assets/arts/character-art/emblems/*.svg",
  {
    eager: true,
    import: "default",
    query: "?url",
  },
);

const tileUrls = import.meta.glob<string>(
  "/assets/arts/terrain-art/tiles/*.png",
  {
    eager: true,
    import: "default",
    query: "?url",
  },
);

const enemySpriteUrls = import.meta.glob<string>(
  "/assets/arts/enemy-art/sprites/*.png",
  {
    eager: true,
    import: "default",
    query: "?url",
  },
);

const TILE_SIZE = 16;

export interface MapAssets {
  tiles: Map<string, HTMLImageElement>;
  overlays: {
    deployment: HTMLImageElement;
    movement: HTMLImageElement;
    attack: HTMLImageElement;
    selected: HTMLImageElement;
  };
  playerSprites: Record<PlayerRace, HTMLImageElement>;
  enemySprites: Record<string, HTMLImageElement>;
}

function loadImage(
  url: string,
  description: string,
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      if (image.naturalWidth !== TILE_SIZE || image.naturalHeight !== TILE_SIZE) {
        reject(
          new Error(
            `${description} must be ${TILE_SIZE} × ${TILE_SIZE}; received ${image.naturalWidth} × ${image.naturalHeight}.`,
          ),
        );
        return;
      }
      resolve(image);
    };
    image.onerror = () => {
      reject(new Error(`Unable to load ${description} from "${url}".`));
    };
    image.src = url;
  });
}

function assetName(path: string): string {
  const fileName = path.slice(path.lastIndexOf("/") + 1);
  return fileName.endsWith(".png") ? fileName.slice(0, -4) : fileName;
}

function loadFlexibleImage(
  url: string,
  description: string,
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      if (
        image.naturalWidth < 16 ||
        image.naturalHeight < 16 ||
        image.naturalWidth > 24 ||
        image.naturalHeight > 24
      ) {
        reject(new Error(`${description} must be 16, 20, or 24 pixels; received ${image.naturalWidth} × ${image.naturalHeight}.`));
        return;
      }
      resolve(image);
    };
    image.onerror = () => reject(new Error(`Unable to load ${description} from "${url}".`));
    image.src = url;
  });
}

export function getCharacterPreviewUrl(raceId: PlayerRaceId): string {
  return characterPreviewUrls[raceId];
}

export function getClassEmblemUrl(classId: PlayerClassId): string {
  const path = `/assets/arts/character-art/emblems/${classId}.svg`;
  const url = classEmblemUrls[path];
  if (!url) {
    throw new Error(`Missing class emblem asset for "${classId}".`);
  }
  return url;
}

export async function loadMapAssets(): Promise<MapAssets> {
  const tileEntries = Object.entries(tileUrls);
  const enemyEntries = Object.entries(enemySpriteUrls);
  const [
    tileImages,
    deploymentOverlay,
    movementOverlay,
    attackOverlay,
    selectedOverlay,
    human,
    elf,
    dwarf,
    beastkin,
    enemyImages,
  ] = await Promise.all([
    Promise.all(
      tileEntries.map(([path, url]) =>
        loadImage(url, `terrain tile "${assetName(path)}"`),
      ),
    ),
    loadImage(deploymentOverlayUrl, "deployment overlay"),
    loadImage(moveOverlayUrl, "movement overlay"),
    loadImage(attackOverlayUrl, "attack overlay"),
    loadImage(selectedOverlayUrl, "selected-tile overlay"),
    loadFlexibleImage(humanSpriteUrl, "human sprite"),
    loadFlexibleImage(elfSpriteUrl, "elf sprite"),
    loadFlexibleImage(dwarfSpriteUrl, "dwarf sprite"),
    loadFlexibleImage(beastkinSpriteUrl, "beastkin sprite"),
    Promise.all(
      enemyEntries.map(([path, url]) =>
        loadFlexibleImage(url, `enemy sprite "${assetName(path)}"`),
      ),
    ),
  ]);

  const tiles = new Map<string, HTMLImageElement>();
  tileEntries.forEach(([path], index) => {
    const image = tileImages[index];
    if (!image) {
      throw new Error(`Terrain tile "${assetName(path)}" did not load.`);
    }
    tiles.set(assetName(path), image);
  });

  const enemySprites = new Map<string, HTMLImageElement>();
  enemyEntries.forEach(([path], index) => {
    const image = enemyImages[index];
    if (!image) {
      throw new Error(`Enemy sprite "${assetName(path)}" did not load.`);
    }
    enemySprites.set(assetName(path), image);
  });

  return {
    tiles,
    overlays: {
      deployment: deploymentOverlay,
      movement: movementOverlay,
      attack: attackOverlay,
      selected: selectedOverlay,
    },
    playerSprites: { human, elf, dwarf, beastkin },
    enemySprites: Object.fromEntries(enemySprites),
  };
}
