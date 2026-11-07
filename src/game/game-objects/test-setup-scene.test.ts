import { describe, expect, it } from "vitest";
import Phaser from "phaser";
import { Sprite } from "../utils/sprite/types.ts";
import { createTestGame, TestSetupScene } from "./test-setup-scene.ts";

describe("TestSetupScene", () => {
  it("should initialize default StickMan texture and fire onReady callback", async () => {
    let callbackFired = false;
    const { game, scene } = await createTestGame({
      onReady: () => {
        callbackFired = true;
      },
    });

    expect(callbackFired).toBe(true);
    expect(scene).toBeInstanceOf(TestSetupScene);
    expect(scene).toBeInstanceOf(Phaser.Scene);
    expect(scene.textures.exists(Sprite.StickMan)).toBe(true);

    game.destroy(true);
  });

  it("should support registering additional sprites", async () => {
    const { game, scene } = await createTestGame({
      additionalSprites: [
        {
          key: "custom-hazard",
          frameWidth: 64,
          frameHeight: 64,
          framesCount: 4,
        },
      ],
    });

    expect(scene.textures.exists("custom-hazard")).toBe(true);
    expect(scene.textures.exists(Sprite.StickMan)).toBe(true);

    game.destroy(true);
  });
});
