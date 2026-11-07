import { describe, expect, it, vi } from "vitest";
import type { Animations } from "phaser";
import { createSpriteAnimations } from "./functions.ts";
import { Sprite, type SpriteAnimation } from "./types.ts";

describe("createSpriteAnimations", () => {
  it("should create animations on animationState without reversing when reverse is falsy", () => {
    const mockGenerateFrameNumbers = vi.fn().mockReturnValue([
      { key: "StickMan", frame: 0 },
      { key: "StickMan", frame: 1 },
    ]);
    const mockCreate = vi.fn();

    const mockAnimationState = {
      generateFrameNumbers: mockGenerateFrameNumbers,
      create: mockCreate,
    } as unknown as Animations.AnimationState;

    const testAnimations: SpriteAnimation[] = [
      {
        key: "test-anim",
        animationsFrames: [
          {
            spriteKey: Sprite.StickMan,
            start: 0,
            end: 1,
          },
        ],
        frameRate: 10,
        repeat: -1,
      },
    ];

    createSpriteAnimations(mockAnimationState, testAnimations);

    expect(mockGenerateFrameNumbers).toHaveBeenCalledWith(Sprite.StickMan, { start: 0, end: 1 });
    expect(mockCreate).toHaveBeenCalledWith({
      key: "test-anim",
      frames: [
        { key: "StickMan", frame: 0 },
        { key: "StickMan", frame: 1 },
      ],
      frameRate: 10,
      repeat: -1,
      repeatDelay: undefined,
    });
  });

  it("should reverse frames when reverse is true", () => {
    const frame0 = { key: "StickMan", frame: 0 };
    const frame1 = { key: "StickMan", frame: 1 };
    const mockGenerateFrameNumbers = vi.fn().mockReturnValue([frame0, frame1]);
    const mockCreate = vi.fn();

    const mockAnimationState = {
      generateFrameNumbers: mockGenerateFrameNumbers,
      create: mockCreate,
    } as unknown as Animations.AnimationState;

    const testAnimations: SpriteAnimation[] = [
      {
        key: "reverse-anim",
        animationsFrames: [
          {
            spriteKey: Sprite.StickMan,
            start: 0,
            end: 1,
            reverse: true,
          },
        ],
        frameRate: 12,
        repeat: 0,
        repeatDelay: 100,
      },
    ];

    createSpriteAnimations(mockAnimationState, testAnimations);

    expect(mockGenerateFrameNumbers).toHaveBeenCalledWith(Sprite.StickMan, { start: 0, end: 1 });
    expect(mockCreate).toHaveBeenCalledWith({
      key: "reverse-anim",
      frames: [frame1, frame0],
      frameRate: 12,
      repeat: 0,
      repeatDelay: 100,
    });
  });

  it("should concatenate frames across multiple animation frame segments", () => {
    const segment1Frames = [{ key: "StickMan", frame: 0 }];
    const segment2Frames = [
      { key: "StickMan", frame: 10 },
      { key: "StickMan", frame: 11 },
    ];

    const mockGenerateFrameNumbers = vi
      .fn()
      .mockImplementation((_key: string, config: { start: number; end: number }) => {
        if (config.start === 0) return [...segment1Frames];
        return [...segment2Frames];
      });
    const mockCreate = vi.fn();

    const mockAnimationState = {
      generateFrameNumbers: mockGenerateFrameNumbers,
      create: mockCreate,
    } as unknown as Animations.AnimationState;

    const testAnimations: SpriteAnimation[] = [
      {
        key: "multi-segment",
        animationsFrames: [
          {
            spriteKey: Sprite.StickMan,
            start: 0,
            end: 0,
          },
          {
            spriteKey: Sprite.StickMan,
            start: 10,
            end: 11,
          },
        ],
        frameRate: 24,
        repeat: 1,
      },
    ];

    createSpriteAnimations(mockAnimationState, testAnimations);

    expect(mockCreate).toHaveBeenCalledWith({
      key: "multi-segment",
      frames: [
        { key: "StickMan", frame: 0 },
        { key: "StickMan", frame: 10 },
        { key: "StickMan", frame: 11 },
      ],
      frameRate: 24,
      repeat: 1,
      repeatDelay: undefined,
    });
  });

  it("should handle empty animation array without calling create", () => {
    const mockCreate = vi.fn();
    const mockAnimationState = {
      generateFrameNumbers: vi.fn(),
      create: mockCreate,
    } as unknown as Animations.AnimationState;

    createSpriteAnimations(mockAnimationState, []);

    expect(mockCreate).not.toHaveBeenCalled();
  });
});
