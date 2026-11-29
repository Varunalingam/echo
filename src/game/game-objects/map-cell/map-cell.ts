import Phaser from "phaser";
import type { PhysicsConfig } from "./types.ts";
import type { TextureConfig } from "../../utils/sprite/types.ts";
import { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { createSpriteAnimations } from "../../utils/sprite/functions.ts";
import { PhysicsPart } from "../physics-part/physics-part.ts";

export class MapCell extends Phaser.GameObjects.Sprite {
  readonly scene: BaseScene;
  private readonly cellX: number;
  private readonly cellY: number;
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
