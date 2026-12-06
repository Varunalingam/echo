/**
 * @file Test scene configurations and layout definitions.
 *
 * Configures the required sprite assets and generates the grid layout for {@link TestScene},
 * specifying floor platforms, frames, ladders, and climbing ledges.
 */

import { Sprite } from "../../utils/sprite/types.ts";
import { spriteProperties } from "../../utils/sprite/configurations.ts";
import type { SpriteConfig } from "../base-scene/types.ts";
import { type MapConfig, MapType } from "../../controllers/map-controller/types.ts";
import { addFloorHelper } from "../../controllers/map-controller/functions.ts";

/**
 * Array of sprite configurations required by {@link TestScene} during preloading.
 */
export const sprites: SpriteConfig[] = [
  {
    key: Sprite.StickMan,
    ...spriteProperties.StickMan,
  },
  {
    key: Sprite.Map,
    ...spriteProperties.Map,
  },
];

/**
 * Grid matrix representing tile types positioned within the test scene.
 */
const map: (MapType | null)[][] = [
  [],
  [MapType.LadderLeftClimbTarget],
  [MapType.Ladder],
  [null, null, null, null, MapType.ConcreteFloorBothClimbTarget],
  [
    MapType.ConcreteFloor,
    MapType.ConcreteFloorLeftClimbTarget,
    null,
    MapType.ConcreteFloorRightClimbTarget,
    MapType.ConcreteFloor,
  ],
];

/**
 * Generates the full array of {@link MapConfig} descriptors for the test level layout.
 *
 * @returns Populated list of map configurations based on the matrix defined in {@link map}.
 */
export const mapConfig: () => MapConfig[] = () => {
  const mapConfig: MapConfig[] = [];
  addFloorHelper(mapConfig, map);
  return mapConfig;
};
