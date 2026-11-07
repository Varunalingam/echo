import { type Sprite, type SpriteProperties, SpriteType } from "./types.ts";

/**
 * Global registry of sprite definitions and asset locations indexed by Sprite identifier.
 */
export const spriteProperties: Record<Sprite, SpriteProperties> = {
  StickMan: {
    type: SpriteType.SpriteSheet,
    url: "assets/spritesheets/stick-man.png",
    frameWidth: 245,
    frameHeight: 245,
  },
};
