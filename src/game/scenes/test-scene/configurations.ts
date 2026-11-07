import { Sprite } from "../../utils/sprite/types.ts";
import { spriteProperties } from "../../utils/sprite/configurations.ts";
import type { SpriteConfig } from "../base-scene/types.ts";

export const sprites: SpriteConfig[] = [
  {
    key: Sprite.StickMan,
    ...spriteProperties.StickMan,
  },
];
