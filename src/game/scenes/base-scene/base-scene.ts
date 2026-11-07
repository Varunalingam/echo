import Phaser from "phaser";
import type { SpriteConfig } from "./types.ts";
import { SpriteType } from "../../utils/sprite/types.ts";
import { InputController } from "../../controllers/input-controller/input-controller.ts";

/**
 * Base Phaser Scene class providing asset preloading and input controller lifecycle integration.
 */
export class BaseScene extends Phaser.Scene {
  /** Sprite configurations registered for preloading in this scene. */
  private readonly sprites: SpriteConfig[];

  /** Scene input controller managing user inputs and key bindings. */
  readonly inputController = new InputController(this);

  /**
   * Initializes a new BaseScene instance.
   *
   * @param sprites - Sprite configurations to preload during the scene lifecycle.
   */
  constructor(sprites: SpriteConfig[]) {
    super();
    this.sprites = sprites;
  }

  /**
   * Preload lifecycle hook. Loads required spritesheet assets and initializes input controller bindings.
   */
  preload() {
    this.sprites.forEach(({ key, type, frameHeight, frameWidth, url }) => {
      if (type === SpriteType.SpriteSheet) {
        this.load.spritesheet(key, url, { frameWidth: frameWidth!, frameHeight: frameHeight! });
      }
    });

    this.inputController.preload();
  }

  /**
   * Game loop update hook. Delegates per-frame update processing to the scene's input controller.
   *
   * @param time - Current timestamp in milliseconds.
   * @param delta - Delta time in milliseconds since the previous frame.
   */
  update(time: number, delta: number) {
    super.update(time, delta);
    this.inputController.update();
  }
}
