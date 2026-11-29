/**
 * @file Sprite asset metadata and configurations.
 *
 * Defines the static registry of sprite dimensions, spritesheet formats, and asset URLs
 * for each registered {@link Sprite} identifier.
 */

import { type Sprite, type SpriteProps, SpriteType } from "./types.ts";

/**
 * Global registry of sprite definitions and asset locations indexed by {@link Sprite} identifier.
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
