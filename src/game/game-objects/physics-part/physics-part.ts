/**
 * @file Modular physics collision and pass-through trigger game object.
 *
 * Implements sub-cell collision rectangles and calculates world-space snapping vectors
 * for ladder transitions and pass-through climbing mechanics.
 */

import Phaser from "phaser";
import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import {
  type PassThroughPartConfig,
  type PassThroughPartProps,
  type PhysicsPartConfig,
  PhysicsType,
} from "./types.ts";

/**
 * Type guard checking if a physics part configuration is a pass-through configuration.
 *
 * @param config - Configuration to test.
 */
const isPassThroughConfig = (
  config: PhysicsPartConfig | PassThroughPartConfig,
): config is PassThroughPartConfig => config.type === PhysicsType.PassThrough;

/**
 * Rectangle game object representing a physical collider or climbable pass-through zone.
 */
export class PhysicsPart extends Phaser.GameObjects.Rectangle {
  /** Hosting BaseScene instance. */
  scene: BaseScene;

  /** Grid X coordinate of the parent cell. */
  readonly cellX: number;

  /** Grid Y coordinate of the parent cell. */
  readonly cellY: number;

  /** Scaled world-space vectors for climbing transitions, or null for static colliders. */
  readonly props?: PassThroughPartProps | null;

  /**
   * Initializes a static collider physics part.
   *
   * @param scene - The hosting BaseScene instance.
   * @param x - Parent cell grid X coordinate.
   * @param y - Parent cell grid Y coordinate.
   * @param config - Static collider configuration.
   */
  constructor(scene: BaseScene, x: number, y: number, config: PhysicsPartConfig);

  /**
   * Initializes a pass-through climbing trigger physics part with navigation vectors.
   *
   * @param scene - The hosting BaseScene instance.
   * @param x - Parent cell grid X coordinate.
   * @param y - Parent cell grid Y coordinate.
   * @param config - Pass-through climbing configuration.
   */
  constructor(scene: BaseScene, x: number, y: number, config: PassThroughPartConfig);

  constructor(
    scene: BaseScene,
    x: number,
    y: number,
    config: PhysicsPartConfig | PassThroughPartConfig,
  ) {
    super(
      scene,
      (x + (config.endX + config.startX) / 2 - 0.5) * scene.mapController.scale,
      (y + (config.endY + config.startY) / 2 - 0.5) * scene.mapController.scale,
      (config.endX - config.startX) * scene.mapController.scale,
      (config.endY - config.startY) * scene.mapController.scale,
    );
    this.scene = scene;
    this.cellX = x;
    this.cellY = y;

    if (isPassThroughConfig(config)) {
      const scale = this.scene.mapController.scale;
      this.props = {
        targetUp: new Phaser.Math.Vector2(
          (x + config.config.targetUp.x) * scale,
          (y + config.config.targetUp.y) * scale,
        ),
        targetDown: new Phaser.Math.Vector2(
          (x + config.config.targetDown.x) * scale,
          (y + config.config.targetDown.y) * scale,
        ),
        startDown: new Phaser.Math.Vector2(
          (x + config.config.startDown.x) * scale,
          (y + config.config.startDown.y) * scale,
        ),
        startUp: new Phaser.Math.Vector2(
          (x + config.config.startUp.x) * scale,
          (y + config.config.startUp.y) * scale,
        ),
        endUp: new Phaser.Math.Vector2(
          (x + config.config.endUp.x) * scale,
          (y + config.config.endUp.y) * scale,
        ),
        endDown: new Phaser.Math.Vector2(
          (x + config.config.endDown.x) * scale,
          (y + config.config.endDown.y) * scale,
        ),
        type: config.config.type,
      };
    } else {
      this.props = null;
    }
  }
}
