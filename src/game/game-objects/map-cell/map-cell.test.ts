import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import Phaser from "phaser";
import { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { MapCell } from "./map-cell.ts";
import type { PhysicsConfig } from "./types.ts";
import { Sprite, type TextureConfig } from "../../utils/sprite/types.ts";
import { PassThroughPartType, PhysicsType } from "../physics-part/types.ts";
import { PhysicsPart } from "../physics-part/physics-part.ts";

describe("MapCell", () => {
  let game: Phaser.Game;
  let scene: BaseScene;
  const SCALE = 64;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      class TestScene extends BaseScene {
        private readonly onReady: (readyScene: BaseScene) => void;

        constructor(onReady: (readyScene: BaseScene) => void) {
          super([], [], SCALE, 10, 10);
          this.onReady = onReady;
        }

        preload() {
          const canvas = document.createElement("canvas");
          canvas.width = 32 * 20;
          canvas.height = 32;
          this.textures.addSpriteSheet(Sprite.Map, canvas as unknown as HTMLImageElement, {
            frameWidth: 32,
            frameHeight: 32,
          });
        }

        create() {
          this.mapController.create();
          this.onReady(this);
        }
      }

      const testScene = new TestScene((readyScene) => {
        scene = readyScene;
        resolve();
      });

      game = new Phaser.Game({
        type: Phaser.HEADLESS,
        width: 800,
        height: 600,
        input: {
          keyboard: true,
        },
        physics: {
          default: "arcade",
        },
        scene: testScene,
      });
    });
  });

  afterAll(() => {
    game.destroy(true);
  });

  const emptyPhysicsConfig: PhysicsConfig = {
    isWholeStatic: false,
    staticPart: [],
    passThroughPart: [],
  };

  const staticTextureConfig: TextureConfig = {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 1,
    },
  };

  describe("Sprite initialization and display properties", () => {
    it("should instantiate MapCell as a Phaser.GameObjects.Sprite and register with scene", () => {
      const cell = new MapCell(scene, 2, 3, emptyPhysicsConfig, staticTextureConfig);

      expect(cell).toBeInstanceOf(Phaser.GameObjects.Sprite);
      expect(cell).toBeInstanceOf(MapCell);
      expect(cell.scene).toBe(scene);

      // Verify position scaled by mapController.scale
      expect(cell.x).toBe(2 * SCALE);
      expect(cell.y).toBe(3 * SCALE);

      // Verify display size scaled to cell dimensions
      expect(cell.displayWidth).toBe(SCALE);
      expect(cell.displayHeight).toBe(SCALE);

      // Verify it was added to scene's display list
      expect(scene.children.exists(cell)).toBe(true);

      cell.destroy();
    });
  });

  describe("Texture configuration", () => {
    it("should configure static texture and frame without playing animations", () => {
      const config: TextureConfig = {
        isAnimated: false,
        static: {
          spriteKey: Sprite.Map,
          frame: 3,
        },
      };

      const cell = new MapCell(scene, 1, 1, emptyPhysicsConfig, config);

      expect(cell.texture.key).toBe(Sprite.Map);
      expect(cell.frame.name).toBe(3);
      expect(cell.anims.isPlaying).toBe(false);

      cell.destroy();
    });

    it("should configure animated texture, create animation, and start playing", () => {
      const animKey = "test-cell-animation";
      const config: TextureConfig = {
        isAnimated: true,
        animation: {
          key: animKey,
          animationsFrames: [
            {
              spriteKey: Sprite.Map,
              start: 0,
              end: 3,
            },
          ],
          frameRate: 8,
          repeat: -1,
        },
      };

      const cell = new MapCell(scene, 4, 2, emptyPhysicsConfig, config);

      expect(cell.texture.key).toBe(Sprite.Map);
      expect(cell.anims.currentAnim?.key).toBe(animKey);
      expect(cell.anims.isPlaying).toBe(true);

      cell.destroy();
    });
  });

  describe("Physics configuration", () => {
    it("should add MapCell itself to staticGroup when isWholeStatic is true", () => {
      const physicsConfig: PhysicsConfig = {
        isWholeStatic: true,
        staticPart: [],
        passThroughPart: [],
      };

      const staticGroup = scene.mapController.getStaticGroup();
      const cell = new MapCell(scene, 5, 5, physicsConfig, staticTextureConfig);

      expect(staticGroup.contains(cell)).toBe(true);

      cell.destroy();
    });

    it("should not add MapCell itself to staticGroup when isWholeStatic is false", () => {
      const physicsConfig: PhysicsConfig = {
        isWholeStatic: false,
        staticPart: [],
        passThroughPart: [],
      };

      const staticGroup = scene.mapController.getStaticGroup();
      const cell = new MapCell(scene, 6, 6, physicsConfig, staticTextureConfig);

      expect(staticGroup.contains(cell)).toBe(false);

      cell.destroy();
    });

    it("should instantiate and add PhysicsPart objects for each staticPart config", () => {
      const staticGroup = scene.mapController.getStaticGroup();
      const groupAddSpy = vi.spyOn(staticGroup, "add");

      const physicsConfig: PhysicsConfig = {
        isWholeStatic: false,
        staticPart: [
          {
            type: PhysicsType.Static,
            startX: 0,
            startY: 0.8,
            endX: 1,
            endY: 1,
          },
          {
            type: PhysicsType.Static,
            startX: 0.2,
            startY: 0,
            endX: 0.8,
            endY: 0.5,
          },
        ],
        passThroughPart: [],
      };

      const cell = new MapCell(scene, 2, 2, physicsConfig, staticTextureConfig);

      const addedParts = groupAddSpy.mock.calls
        .map((call) => call[0])
        .filter(
          (obj): obj is PhysicsPart =>
            obj instanceof PhysicsPart && obj.cellX === 2 && obj.cellY === 2,
        );

      expect(addedParts.length).toBe(2);
      expect(addedParts[0].props).toBeNull();
      expect(addedParts[1].props).toBeNull();

      // Clean up
      groupAddSpy.mockRestore();
      cell.destroy();
      addedParts.forEach((p) => p.destroy());
    });

    it("should instantiate and add PhysicsPart objects for each passThroughPart config", () => {
      const passThroughGroup = scene.mapController.getPassThroughGroup();
      const groupAddSpy = vi.spyOn(passThroughGroup, "add");

      const physicsConfig: PhysicsConfig = {
        isWholeStatic: false,
        staticPart: [],
        passThroughPart: [
          {
            type: PhysicsType.PassThrough,
            startX: 0.25,
            startY: 0,
            endX: 0.75,
            endY: 1,
            config: {
              type: PassThroughPartType.ClimbC,
              targetUp: { x: 0, y: -1 },
              targetDown: { x: 0, y: 1 },
              startUp: { x: 0, y: 0.95 },
              startDown: { x: 0, y: -0.95 },
              endUp: { x: 0, y: -1 },
              endDown: { x: 0, y: 1 },
            },
          },
        ],
      };

      const cell = new MapCell(scene, 3, 3, physicsConfig, staticTextureConfig);

      const addedParts = groupAddSpy.mock.calls
        .map((call) => call[0])
        .filter(
          (obj): obj is PhysicsPart =>
            obj instanceof PhysicsPart && obj.cellX === 3 && obj.cellY === 3,
        );

      expect(addedParts.length).toBe(1);
      expect(addedParts[0].props?.type).toBe(PassThroughPartType.ClimbC);

      // Clean up
      groupAddSpy.mockRestore();
      cell.destroy();
      addedParts.forEach((p) => p.destroy());
    });

    it("should support combining isWholeStatic, staticPart, and passThroughPart simultaneously", () => {
      const staticGroup = scene.mapController.getStaticGroup();
      const passThroughGroup = scene.mapController.getPassThroughGroup();

      const staticAddSpy = vi.spyOn(staticGroup, "add");
      const passThroughAddSpy = vi.spyOn(passThroughGroup, "add");

      const physicsConfig: PhysicsConfig = {
        isWholeStatic: true,
        staticPart: [
          {
            type: PhysicsType.Static,
            startX: 0,
            startY: 0,
            endX: 1,
            endY: 0.2,
          },
        ],
        passThroughPart: [
          {
            type: PhysicsType.PassThrough,
            startX: 0.1,
            startY: 0.2,
            endX: 0.9,
            endY: 1,
            config: {
              type: PassThroughPartType.ClimbL,
              targetUp: { x: 0, y: -1 },
              targetDown: { x: 0, y: 1 },
              startUp: { x: 0, y: 0 },
              startDown: { x: 0, y: 0 },
              endUp: { x: 0, y: -1 },
              endDown: { x: 0, y: 1 },
            },
          },
        ],
      };

      const cell = new MapCell(scene, 7, 7, physicsConfig, staticTextureConfig);

      expect(staticGroup.contains(cell)).toBe(true);

      const addedStaticParts = staticAddSpy.mock.calls
        .map((call) => call[0])
        .filter(
          (obj): obj is PhysicsPart =>
            obj instanceof PhysicsPart && obj.cellX === 7 && obj.cellY === 7,
        );
      expect(addedStaticParts.length).toBe(1);

      const addedPassParts = passThroughAddSpy.mock.calls
        .map((call) => call[0])
        .filter(
          (obj): obj is PhysicsPart =>
            obj instanceof PhysicsPart && obj.cellX === 7 && obj.cellY === 7,
        );
      expect(addedPassParts.length).toBe(1);
      expect(addedPassParts[0].props?.type).toBe(PassThroughPartType.ClimbL);

      staticAddSpy.mockRestore();
      passThroughAddSpy.mockRestore();
      cell.destroy();
      addedStaticParts.forEach((p) => p.destroy());
      addedPassParts.forEach((p) => p.destroy());
    });
  });
});
