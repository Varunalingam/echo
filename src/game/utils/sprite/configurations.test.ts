import { describe, expect, it } from "vitest";
import { spriteProperties } from "./configurations.ts";
import { Sprite, SpriteType } from "./types.ts";

describe("sprite configurations", () => {
  it("should have configuration for StickMan", () => {
    expect(spriteProperties[Sprite.StickMan]).toBeDefined();
    expect(spriteProperties[Sprite.StickMan].type).toBe(SpriteType.SpriteSheet);
    expect(spriteProperties[Sprite.StickMan].url).toBe("assets/spritesheets/stick-man.png");
    expect(spriteProperties[Sprite.StickMan].frameWidth).toBe(245);
    expect(spriteProperties[Sprite.StickMan].frameHeight).toBe(245);
  });
});
