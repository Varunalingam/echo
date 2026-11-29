import { type Sprite, type SpriteProps, SpriteType } from "./types.ts";

/**
 * Global registry of sprite definitions and asset locations indexed by Sprite identifier.
 */
export const spriteProperties: Record<Sprite, SpriteProps> = {
  StickMan: {
    type: SpriteType.SpriteSheet,
    url: "assets/spritesheets/stick-man.png",
    frameWidth: 245,
    frameHeight: 245,
  },
  Map: {
    type: SpriteType.SpriteSheet,
    url: "assets/spritesheets/map.png",
    frameWidth: 245,
    frameHeight: 245,
  },
};
