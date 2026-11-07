import { Sprite, type SpriteProperties } from "../../utils/sprite/types.ts";

/**
 * Configuration descriptor for loading a sprite in a scene, pairing the sprite key with its properties.
 */
export type SpriteConfig = SpriteProperties & { key: Sprite };
