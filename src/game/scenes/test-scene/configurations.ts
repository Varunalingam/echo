import { Sprite } from "../../utils/sprite/types.ts";
import { spriteProperties } from "../../utils/sprite/configurations.ts";
import type { SpriteConfig } from "../base-scene/types.ts";
import {
  ClimbTargetMapType,
  FloorMapType,
  type MapConfig,
} from "../../controllers/map-controller/types.ts";
import { addFloorHelper } from "../../controllers/map-controller/functions.ts";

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

const map: (FloorMapType | null)[][] = [
  [],
  [ClimbTargetMapType.Ladder],
  [ClimbTargetMapType.Ladder],
  [],
  [
    FloorMapType.Concrete,
    ClimbTargetMapType.FloorR,
    null,
    ClimbTargetMapType.FloorL,
    FloorMapType.Concrete,
  ],
];

export const mapConfig: () => MapConfig[] = () => {
  const mapConfig: MapConfig[] = [];
  addFloorHelper(mapConfig, map);
  return mapConfig;
};
