/**
 * @file MapCell game object representing an individual grid tile.
 *
 * Renders static or animated cell textures and instantiates static physics colliders
 * and pass-through triggers according to its {@link PhysicsConfig}.
 */

import Phaser from "phaser";
import type { PhysicsConfig } from "./types.ts";
import type { TextureConfig } from "../../utils/sprite/types.ts";
import { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { createSpriteAnimations } from "../../utils/sprite/functions.ts";
import { PhysicsPart } from "../physics-part/physics-part.ts";

/**
 * Individual grid cell sprite within the level map.
 */
export class MapCell extends Phaser.GameObjects.Sprite {
  /** Hosting BaseScene instance. */
  readonly scene: BaseScene;

  /** Grid X coordinate. */
  private readonly cellX: number;

  /** Grid Y coordinate. */
  private readonly cellY: number;

  /**
   * Instantiates a new MapCell.
   *
   * @param scene - The hosting BaseScene instance.
   * @param x - Grid X position.
   * @param y - Grid Y position.
   * @param physicsConfig - Physics configuration declaring static colliders and pass-through triggers.
   * @param textureConfig - Texture configuration defining static frame or animation details.
   */
  constructor(
    scene: BaseScene,
    x: number,
    y: number,
    physicsConfig: PhysicsConfig,
    textureConfig: TextureConfig,
  ) {
    super(
      scene,
      x * scene.mapController.scale,
      y * scene.mapController.scale,
      !textureConfig.isAnimated
        ? textureConfig.static.spriteKey
        : textureConfig.animation.animationsFrames[0].spriteKey,
      !textureConfig.isAnimated
        ? textureConfig.static.frame
        : textureConfig.animation.animationsFrames[0].start,
    );
    this.scene = scene;
    this.cellX = x;
    this.cellY = y;
    this.scene.add.existing(this);
    this.setDisplaySize(this.scene.mapController.scale, this.scene.mapController.scale);

    if (textureConfig.isAnimated) {
      createSpriteAnimations(this.anims, [textureConfig.animation]);
      this.play(textureConfig.animation.key);
    }

    if (physicsConfig.isWholeStatic) {
      this.scene.mapController.getStaticGroup().add(this);
    }

    physicsConfig.staticPart.forEach((config) => {
      this.scene.mapController
        .getStaticGroup()
        .add(new PhysicsPart(this.scene, this.cellX, this.cellY, config));
    });

    physicsConfig.passThroughPart.forEach((config) => {
      this.scene.mapController
        .getPassThroughGroup()
        .add(new PhysicsPart(this.scene, this.cellX, this.cellY, config));
    });
  }
}
