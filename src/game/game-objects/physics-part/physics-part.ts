import Phaser from "phaser";
import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import {
  type PassThroughPartConfig,
  type PassThroughPartProps,
  type PhysicsPartConfig,
  PhysicsType,
} from "./types.ts";

const isPassThroughConfig = (
  config: PhysicsPartConfig | PassThroughPartConfig,
): config is PassThroughPartConfig => config.type === PhysicsType.PassThrough;

export class PhysicsPart extends Phaser.GameObjects.Rectangle {
  scene: BaseScene;
  readonly cellX: number;
  readonly cellY: number;
  readonly props?: PassThroughPartProps | null;

  constructor(scene: BaseScene, x: number, y: number, config: PhysicsPartConfig);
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
