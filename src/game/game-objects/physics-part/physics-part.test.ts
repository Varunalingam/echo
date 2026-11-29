import { afterAll, beforeAll, describe, expect, it } from "vitest";
import Phaser from "phaser";
import { Sprite } from "../../utils/sprite/types.ts";
import { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { PhysicsPart } from "./physics-part.ts";
import {
  PassThroughPartType,
  type PassThroughPartConfig,
  type PhysicsPartConfig,
  PhysicsType,
} from "./types.ts";

describe("PhysicsPart", () => {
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

  describe("Static PhysicsPart", () => {
    it("should instantiate PhysicsPart as a Phaser.GameObjects.Rectangle", () => {
      const config: PhysicsPartConfig = {
        type: PhysicsType.Static,
        startX: 0,
        startY: 0,
        endX: 1,
        endY: 1,
      };

      const part = new PhysicsPart(scene, 1, 1, config);

      expect(part).toBeInstanceOf(Phaser.GameObjects.Rectangle);
      expect(part).toBeInstanceOf(PhysicsPart);
      expect(part.scene).toBe(scene);
      expect(part.cellX).toBe(1);
      expect(part.cellY).toBe(1);
      expect(part.props).toBeNull();

      part.destroy();
    });

    it("should compute correct center position and dimensions for unit cell static bounds", () => {
      const config: PhysicsPartConfig = {
        type: PhysicsType.Static,
        startX: 0,
        startY: 0,
        endX: 1,
        endY: 1,
      };

      const x = 3;
      const y = 5;
      const part = new PhysicsPart(scene, x, y, config);

      // Center X: (3 + (1 + 0) / 2 - 0.5) * 64 = 3 * 64 = 192
      // Center Y: (5 + (1 + 0) / 2 - 0.5) * 64 = 5 * 64 = 320
      // Width: (1 - 0) * 64 = 64
      // Height: (1 - 0) * 64 = 64
      expect(part.x).toBe(192);
      expect(part.y).toBe(320);
      expect(part.width).toBe(64);
      expect(part.height).toBe(64);

      part.destroy();
    });

    it("should compute correct position and dimensions for partial and offset static bounds", () => {
      const config: PhysicsPartConfig = {
        type: PhysicsType.Static,
        startX: 0.25,
        startY: 0.1,
        endX: 0.75,
        endY: 0.9,
      };

      const x = 2;
      const y = 4;
      const part = new PhysicsPart(scene, x, y, config);

      // Center X: (2 + (0.75 + 0.25) / 2 - 0.5) * 64 = 2 * 64 = 128
      // Center Y: (4 + (0.9 + 0.1) / 2 - 0.5) * 64 = 4 * 64 = 256
      // Width: (0.75 - 0.25) * 64 = 0.5 * 64 = 32
      // Height: (0.9 - 0.1) * 64 = 0.8 * 64 = 51.2
      expect(part.x).toBeCloseTo(128);
      expect(part.y).toBeCloseTo(256);
      expect(part.width).toBeCloseTo(32);
      expect(part.height).toBeCloseTo(51.2);

      part.destroy();
    });

    it("should compute correct coordinates for asymmetric offsets", () => {
      const config: PhysicsPartConfig = {
        type: PhysicsType.Static,
        startX: 0,
        startY: 0.5,
        endX: 0.5,
        endY: 1.0,
      };

      const x = 0;
      const y = 0;
      const part = new PhysicsPart(scene, x, y, config);

      // Center X: (0 + 0.25 - 0.5) * 64 = -16
      // Center Y: (0 + 0.75 - 0.5) * 64 = 16
      // Width: 0.5 * 64 = 32
      // Height: 0.5 * 64 = 32
      expect(part.x).toBe(-16);
      expect(part.y).toBe(16);
      expect(part.width).toBe(32);
      expect(part.height).toBe(32);

      part.destroy();
    });
  });

  describe("PassThrough PhysicsPart", () => {
    const createPassThroughConfig = (
      type: PassThroughPartType = PassThroughPartType.ClimbC,
    ): PassThroughPartConfig => ({
      type: PhysicsType.PassThrough,
      startX: 0.25,
      startY: -0.05,
      endX: 0.75,
      endY: 1.05,
      config: {
        type,
        targetUp: { x: 0, y: -1 },
        targetDown: { x: 0, y: 1 },
        startUp: { x: 0, y: 0.95 },
        startDown: { x: 0, y: -0.95 },
        endUp: { x: 0.1, y: -0.8 },
        endDown: { x: -0.1, y: 0.8 },
      },
    });

    it("should instantiate PassThrough part with valid props and correct geometry", () => {
      const config = createPassThroughConfig(PassThroughPartType.ClimbC);
      const x = 2;
      const y = 3;
      const part = new PhysicsPart(scene, x, y, config);

      // Center X: (2 + (0.75 + 0.25) / 2 - 0.5) * 64 = 2 * 64 = 128
      // Center Y: (3 + (1.05 - 0.05) / 2 - 0.5) * 64 = 3 * 64 = 192
      // Width: (0.75 - 0.25) * 64 = 32
      // Height: (1.05 - (-0.05)) * 64 = 1.1 * 64 = 70.4
      expect(part.x).toBeCloseTo(128);
      expect(part.y).toBeCloseTo(192);
      expect(part.width).toBeCloseTo(32);
      expect(part.height).toBeCloseTo(70.4);

      expect(part.props).not.toBeNull();
      expect(part.props?.type).toBe(PassThroughPartType.ClimbC);

      part.destroy();
    });

    it("should correctly compute and scale all 6 Vector2 positions in props", () => {
      const config = createPassThroughConfig(PassThroughPartType.ClimbC);
      const x = 3;
      const y = 5;
      const part = new PhysicsPart(scene, x, y, config);

      const props = part.props!;
      expect(props.targetUp).toBeInstanceOf(Phaser.Math.Vector2);
      expect(props.targetDown).toBeInstanceOf(Phaser.Math.Vector2);
      expect(props.startUp).toBeInstanceOf(Phaser.Math.Vector2);
      expect(props.startDown).toBeInstanceOf(Phaser.Math.Vector2);
      expect(props.endUp).toBeInstanceOf(Phaser.Math.Vector2);
      expect(props.endDown).toBeInstanceOf(Phaser.Math.Vector2);

      // targetUp: (3 + 0) * 64 = 192, (5 + (-1)) * 64 = 256
      expect(props.targetUp.x).toBeCloseTo(192);
      expect(props.targetUp.y).toBeCloseTo(256);

      // targetDown: (3 + 0) * 64 = 192, (5 + 1) * 64 = 384
      expect(props.targetDown.x).toBeCloseTo(192);
      expect(props.targetDown.y).toBeCloseTo(384);

      // startUp: (3 + 0) * 64 = 192, (5 + 0.95) * 64 = 380.8
      expect(props.startUp.x).toBeCloseTo(192);
      expect(props.startUp.y).toBeCloseTo(380.8);

      // startDown: (3 + 0) * 64 = 192, (5 - 0.95) * 64 = 259.2
      expect(props.startDown.x).toBeCloseTo(192);
      expect(props.startDown.y).toBeCloseTo(259.2);

      // endUp: (3 + 0.1) * 64 = 198.4, (5 - 0.8) * 64 = 268.8
      expect(props.endUp.x).toBeCloseTo(198.4);
      expect(props.endUp.y).toBeCloseTo(268.8);

      // endDown: (3 - 0.1) * 64 = 185.6, (5 + 0.8) * 64 = 371.2
      expect(props.endDown.x).toBeCloseTo(185.6);
      expect(props.endDown.y).toBeCloseTo(371.2);

      part.destroy();
    });

    it("should correctly preserve pass-through types (ClimbL, ClimbR, ClimbC)", () => {
      const types = [
        PassThroughPartType.ClimbL,
        PassThroughPartType.ClimbR,
        PassThroughPartType.ClimbC,
      ];

      for (const passType of types) {
        const config = createPassThroughConfig(passType);
        const part = new PhysicsPart(scene, 1, 1, config);
        expect(part.props?.type).toBe(passType);
        part.destroy();
      }
    });
  });

  describe("Arcade Physics Group Integration", () => {
    it("should successfully be added to map staticGroup", () => {
      const config: PhysicsPartConfig = {
        type: PhysicsType.Static,
        startX: 0,
        startY: 0,
        endX: 1,
        endY: 1,
      };

      const part = new PhysicsPart(scene, 1, 1, config);
      const staticGroup = scene.mapController.getStaticGroup();

      staticGroup.add(part);
      expect(staticGroup.contains(part)).toBe(true);

      part.destroy();
    });

    it("should successfully be added to map passThroughGroup", () => {
      const config: PassThroughPartConfig = {
        type: PhysicsType.PassThrough,
        startX: 0.2,
        startY: 0,
        endX: 0.8,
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
      };

      const part = new PhysicsPart(scene, 2, 2, config);
      const passThroughGroup = scene.mapController.getPassThroughGroup();

      passThroughGroup.add(part);
      expect(passThroughGroup.contains(part)).toBe(true);

      part.destroy();
    });
  });
});
