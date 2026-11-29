import Phaser from "phaser";
import { Sprite } from "../utils/sprite/types.ts";
import { spriteProperties } from "../utils/sprite/configurations.ts";

export type AdditionalSpriteConfig = {
  key: string;
  frameWidth: number;
  frameHeight: number;
  framesCount?: number;
};

export type TestSetupSceneOptions = {
  onReady?: (scene: TestSetupScene) => void;
  additionalSprites?: AdditionalSpriteConfig[];
};

export class TestSetupScene extends Phaser.Scene {
  private readonly onReadyCallback?: (scene: TestSetupScene) => void;
  private readonly additionalSprites?: AdditionalSpriteConfig[];

  constructor(options?: TestSetupSceneOptions) {
    super({ key: "TestSetupScene" });
    this.onReadyCallback = options?.onReady;
    this.additionalSprites = options?.additionalSprites;
  }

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

  create() {
    this.onReadyCallback?.(this);
  }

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
