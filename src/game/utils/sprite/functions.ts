/**
 * @file Helper functions for sprite animation creation and registration.
 *
 * Provides batch registration utilities mapping structured animation descriptors
 * to Phaser's native animation manager.
 */

import { Animations, type Types } from "phaser";
import type { SpriteAnimation } from "./types.ts";

/**
 * Creates and registers animations on a Phaser AnimationState using an array of sprite animation descriptors.
 *
 * Each configuration generates frames from the target spritesheet (reversing frame order if specified)
 * and defines the animation with its key, frame rate, and repeat parameters.
 *
 * @param animationState - The Phaser AnimationState manager to register animations with.
 * @param spriteAnimations - An array of animation configurations defining keys, frame ranges, and playback options.
 */
export const createSpriteAnimations = (
  animationState: Animations.AnimationState,
  spriteAnimations: SpriteAnimation[],
) => {
  for (let { key, animationsFrames, frameRate, repeat, repeatDelay } of spriteAnimations) {
    animationState.create({
      key,
      frames: animationsFrames
        .map(({ spriteKey, start, end, reverse }): Types.Animations.AnimationFrame[] => {
          const frames = animationState.generateFrameNumbers(spriteKey, { start, end });
          return reverse ? frames.reverse() : frames;
        })
        .reduce((a, b) => a.concat(b)),
      frameRate,
      repeat,
      repeatDelay,
    });
  }
};
