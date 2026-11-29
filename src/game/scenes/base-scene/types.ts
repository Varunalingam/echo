/**
 * @file Type definitions for BaseScene.
 *
 * Defines configuration types for sprite loading and asset registrations in scenes.
 */

import { Sprite, type SpriteProps } from "../../utils/sprite/types.ts";

/**
 * Configuration descriptor for loading a sprite in a scene, pairing the sprite key with its properties.
 */
export type SpriteConfig = SpriteProps & { key: Sprite };
