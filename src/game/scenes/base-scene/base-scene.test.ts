import { describe, expect, it, vi } from "vitest";
import Phaser from "phaser";
import { BaseScene } from "./base-scene.ts";
import type { SpriteConfig } from "./types.ts";
import { Sprite, SpriteType } from "../../utils/sprite/types.ts";

describe("BaseScene", () => {
  describe("unit tests", () => {
    it("should instantiate BaseScene as a Phaser.Scene", () => {
      const scene = new BaseScene([], [], 32, 10, 10);
      expect(scene).toBeInstanceOf(Phaser.Scene);
      expect(scene).toBeInstanceOf(BaseScene);
    });

    const createMockScene = (sprites: SpriteConfig[]) => {
      const scene = new BaseScene(sprites, [], 32, 10, 10);
      const mockSpritesheet = vi.fn();
      scene.load = {
        spritesheet: mockSpritesheet,
      } as unknown as Phaser.Loader.LoaderPlugin;
      scene.input = {
        keyboard: {
          addKey: vi.fn().mockReturnValue({ isDown: false }),
          addKeys: vi.fn().mockReturnValue({}),
          on: vi.fn(),
        },
      } as unknown as Phaser.Input.InputPlugin;
      return { scene, mockSpritesheet };
    };

    it("should call this.load.spritesheet for sprites configured as SpriteType.SpriteSheet", () => {
      const sprites: SpriteConfig[] = [
        {
          key: Sprite.StickMan,
          type: SpriteType.SpriteSheet,
          url: "assets/spritesheets/stick-man.png",
          frameWidth: 245,
          frameHeight: 245,
        },
      ];

      const { scene, mockSpritesheet } = createMockScene(sprites);

      scene.preload();

      expect(mockSpritesheet).toHaveBeenCalledTimes(1);
      expect(mockSpritesheet).toHaveBeenCalledWith(
        Sprite.StickMan,
        "assets/spritesheets/stick-man.png",
        {
          frameWidth: 245,
          frameHeight: 245,
        },
      );
    });

    it("should not call this.load.spritesheet for non-spritesheet sprites", () => {
      const sprites: SpriteConfig[] = [
        {
          key: Sprite.StickMan,
          type: SpriteType.Sprite,
          url: "assets/spritesheets/stick-man.png",
          frameWidth: 245,
          frameHeight: 245,
        },
      ];

      const { scene, mockSpritesheet } = createMockScene(sprites);

      scene.preload();

      expect(mockSpritesheet).not.toHaveBeenCalled();
    });

    it("should only load sprites with type SpriteType.SpriteSheet when given a mixed list", () => {
      const sprites: SpriteConfig[] = [
        {
          key: Sprite.StickMan,
          type: SpriteType.SpriteSheet,
          url: "assets/spritesheets/stick-man.png",
          frameWidth: 245,
          frameHeight: 245,
        },
        {
          key: "AnotherSprite" as Sprite,
          type: SpriteType.Sprite,
          url: "assets/spritesheets/other.png",
          frameWidth: 100,
          frameHeight: 100,
        },
      ];

      const { scene, mockSpritesheet } = createMockScene(sprites);

      scene.preload();

      expect(mockSpritesheet).toHaveBeenCalledTimes(1);
      expect(mockSpritesheet).toHaveBeenCalledWith(
        Sprite.StickMan,
        "assets/spritesheets/stick-man.png",
        {
          frameWidth: 245,
          frameHeight: 245,
        },
      );
    });

    it("should handle empty sprites array without calling loader", () => {
      const { scene, mockSpritesheet } = createMockScene([]);

      scene.preload();

      expect(mockSpritesheet).not.toHaveBeenCalled();
    });

    it("should delegate preload to inputController.preload", () => {
      const { scene } = createMockScene([]);
      const preloadSpy = vi.spyOn(scene.inputController, "preload");

      scene.preload();

      expect(preloadSpy).toHaveBeenCalledTimes(1);
    });

    it("should delegate update to inputController.update", () => {
      const { scene } = createMockScene([]);
      const updateSpy = vi.spyOn(scene.inputController, "update").mockImplementation(() => {});

      scene.update(100, 16);

      expect(updateSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe("lifecycle integration", () => {
    it("should run preload lifecycle cleanly in a Phaser Game", async () => {
      await new Promise<void>((resolve, reject) => {
        const sprites: SpriteConfig[] = [
          {
            key: Sprite.StickMan,
            type: SpriteType.SpriteSheet,
            url: "assets/spritesheets/stick-man.png",
            frameWidth: 245,
            frameHeight: 245,
          },
        ];

        class ConcreteScene extends BaseScene {
          constructor() {
            super(sprites, [], 32, 10, 10);
          }

          create() {
            try {
              expect(this).toBeInstanceOf(BaseScene);
              this.game.destroy(true);
              resolve();
            } catch (err) {
              this.game.destroy(true);
              reject(err);
            }
          }
        }

        new Phaser.Game({
          type: Phaser.HEADLESS,
          width: 800,
          height: 600,
          input: {
            keyboard: true,
          },
          scene: ConcreteScene,
        });
      });
    });
  });
});
