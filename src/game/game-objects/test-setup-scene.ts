/**
 * @file Headless testing fixture and in-memory texture scene.
 *
 * Provides dummy HTML5 canvas texture generators and test helper factories
 * allowing automated unit and integration tests to exercise Phaser scenes,
 * physics collisions, and animations in headless environments.
 */

import Phaser from "phaser";
import { Sprite } from "../utils/sprite/types.ts";
import { spriteProperties } from "../utils/sprite/configurations.ts";

/**
 * Configuration options for generating synthetic test sprite sheets.
 */
export type AdditionalSpriteConfig = {
  /** Texture key name. */
  key: string;
  /** Frame width in pixels. */
  frameWidth: number;
  /** Frame height in pixels. */
  frameHeight: number;
  /** Total number of dummy frames to generate in the canvas spritesheet (defaults to 10). */
  framesCount?: number;
};

/**
 * Options configuring the headless test scene.
 */
export type TestSetupSceneOptions = {
  /** Callback fired once the test scene has completed preload and create lifecycle hooks. */
  onReady?: (scene: TestSetupScene) => void;
  /** Additional custom spritesheets to generate in-memory during preload. */
  additionalSprites?: AdditionalSpriteConfig[];
};

/**
 * Headless Phaser Scene creating in-memory canvas dummy textures for test suites.
 */
export class TestSetupScene extends Phaser.Scene {
  /** Callback executed when scene is ready. */
  private readonly onReadyCallback?: (scene: TestSetupScene) => void;

  /** Custom sprites to generate. */
  private readonly additionalSprites?: AdditionalSpriteConfig[];

  /**
   * Initializes the test setup scene.
   *
   * @param options - Configuration options and ready callbacks.
   */
  constructor(options?: TestSetupSceneOptions) {
    super({ key: "TestSetupScene" });
    this.onReadyCallback = options?.onReady;
    this.additionalSprites = options?.additionalSprites;
  }

  /**
   * Preload hook creating the default StickMan dummy spritesheet and any additional requested sprites.
   */
  preload() {
    this.createDummySpriteSheet(
      Sprite.StickMan,
      spriteProperties.StickMan.frameWidth ?? 245,
      spriteProperties.StickMan.frameHeight ?? 245,
      300,
    );

    if (this.additionalSprites) {
      for (const sprite of this.additionalSprites) {
        this.createDummySpriteSheet(
          sprite.key,
          sprite.frameWidth,
          sprite.frameHeight,
          sprite.framesCount ?? 10,
        );
      }
    }
  }

  /**
   * Create hook firing the onReady callback.
   */
  create() {
    this.onReadyCallback?.(this);
  }

  /**
   * Generates an in-memory HTML5 canvas and registers it as a spritesheet texture in the Phaser TextureManager.
   *
   * @param key - Unique texture key.
   * @param frameWidth - Pixel width per frame.
   * @param frameHeight - Pixel height per frame.
   * @param framesCount - Number of contiguous frames in the horizontal strip.
   */
  createDummySpriteSheet(
    key: string,
    frameWidth: number,
    frameHeight: number,
    framesCount: number = 10,
  ) {
    if (this.textures.exists(key)) {
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = frameWidth * framesCount;
    canvas.height = frameHeight;
    this.textures.addSpriteSheet(key, canvas as unknown as HTMLImageElement, {
      frameWidth,
      frameHeight,
    });
  }
}

/**
 * Boots a headless {@link Phaser.Game} instance configured with {@link TestSetupScene}.
 *
 * @param sceneOptions - Configuration options and onReady listener.
 * @returns Promise resolving with the initialized game and scene instances.
 */
export const createTestGame = (
  sceneOptions?: TestSetupSceneOptions,
): Promise<{ game: Phaser.Game; scene: TestSetupScene }> => {
  return new Promise((resolve) => {
    let testScene: TestSetupScene;

    testScene = new TestSetupScene({
      ...sceneOptions,
      onReady: (readyScene) => {
        sceneOptions?.onReady?.(readyScene);
        resolve({ game, scene: readyScene });
      },
    });

    const game: Phaser.Game = new Phaser.Game({
      type: Phaser.HEADLESS,
      width: 800,
      height: 600,
      physics: {
        default: "arcade",
      },
      scene: testScene,
    });
  });
};
