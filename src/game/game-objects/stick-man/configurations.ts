/**
 * @file Animation sequence descriptors and movement matrix for the StickMan entity.
 *
 * Maps spritesheet frame ranges to named animation states, and maps action/direction combinations
 * to directional velocities (vX, vY), loop animations, and entry/exit transition animations.
 */

import { StickManAction, StickManAnimation, StickManDirection } from "./types.ts";
import { Sprite, type SpriteAnimation } from "../../utils/sprite/types.ts";

/**
 * Array of sprite animation configurations for all StickMan locomotion, jumping, crouching,
 * climbing, attacking, and falling animations.
 */
export const animations: SpriteAnimation[] = [
  {
    key: StickManAnimation.WalkL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 0,
        end: 11,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.WalkR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 12,
        end: 23,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.RunL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 24,
        end: 35,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.RunR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 36,
        end: 47,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.JumpL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 48,
        end: 59,
        reverse: true,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.JumpR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 60,
        end: 71,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.EndCrouchL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 72,
        end: 77,
        reverse: true,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.StartCrouchL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 78,
        end: 83,
        reverse: true,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.StartCrouchR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 84,
        end: 89,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.EndCrouchR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 90,
        end: 95,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.WallHangL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 96,
        end: 107,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.WallHangR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 108,
        end: 119,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.WallHangC,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 120,
        end: 131,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.Idle,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 132,
        end: 143,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.CrouchL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 144,
        end: 155,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.CrouchR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 156,
        end: 167,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.ClimbL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 168,
        end: 179,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.ClimbC,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 180,
        end: 191,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.ClimbR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 192,
        end: 203,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.AttackL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 204,
        end: 215,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.AttackR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 216,
        end: 227,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.DropL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 48,
        end: 53,
        reverse: true,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.SJumpL,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 54,
        end: 57,
        reverse: true,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.SJumpR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 62,
        end: 65,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.DropR,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 66,
        end: 71,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.CrouchIdle,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 228,
        end: 239,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAction.Fall,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 240,
        end: 251,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.FallEnd,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 252,
        end: 263,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.DropC,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 264,
        end: 275,
      },
    ],
    frameRate: 12,
    repeat: 0,
  },
  {
    key: StickManAnimation.AttackIdle,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 276,
        end: 287,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
  {
    key: StickManAnimation.Angel,
    animationsFrames: [
      {
        spriteKey: Sprite.StickMan,
        start: 288,
        end: 299,
      },
    ],
    frameRate: 12,
    repeat: -1,
  },
];

/**
 * State and movement lookup matrix.
 *
 * Maps `[StickManAction][StickManDirection]` to directional velocity multipliers (`vX`, `vY`),
 * the looping character animation (`playerAnimation`), and optional transitional animations
 * (`startAnimation`, `endAnimation`).
 */
export const playerMovement: Record<
  StickManAction,
  Record<
    StickManDirection,
    {
      playerAnimation: StickManAnimation;
      vX: number;
      vY: number;
      startAnimation?: StickManAnimation;
      endAnimation?: StickManAnimation;
    }
  >
> = {
  Walk: {
    Forward: {
      playerAnimation: StickManAnimation.WalkR,
      vX: 1,
      vY: 0,
    },
    Reverse: {
      playerAnimation: StickManAnimation.WalkL,
      vX: -1,
      vY: 0,
    },
    None: {
      playerAnimation: StickManAnimation.Idle,
      vX: 0,
      vY: 0,
    },
  },
  Run: {
    Forward: {
      playerAnimation: StickManAnimation.RunR,
      vX: 2,
      vY: 0,
    },
    Reverse: {
      playerAnimation: StickManAnimation.RunL,
      vX: -2,
      vY: 0,
    },
    None: {
      playerAnimation: StickManAnimation.Idle,
      vX: 0,
      vY: 0,
    },
  },
  Crouch: {
    Forward: {
      playerAnimation: StickManAnimation.CrouchR,
      vX: 1,
      vY: 0,
      startAnimation: StickManAnimation.StartCrouchR,
      endAnimation: StickManAnimation.EndCrouchR,
    },
    Reverse: {
      playerAnimation: StickManAnimation.CrouchL,
      vX: -1,
      vY: 0,
      startAnimation: StickManAnimation.StartCrouchL,
      endAnimation: StickManAnimation.EndCrouchL,
    },
    None: {
      playerAnimation: StickManAnimation.CrouchIdle,
      vX: 0,
      vY: 0,
      startAnimation: StickManAnimation.StartCrouchR,
      endAnimation: StickManAnimation.EndCrouchR,
    },
  },
  ClimbR: {
    Forward: {
      playerAnimation: StickManAnimation.ClimbR,
      vX: 0,
      vY: -1,
      startAnimation: StickManAnimation.SJumpR,
      endAnimation: StickManAnimation.DropR,
    },
    Reverse: {
      playerAnimation: StickManAnimation.ClimbR,
      vX: 0,
      vY: 1,
      startAnimation: StickManAnimation.DropR,
      endAnimation: StickManAnimation.DropR,
    },
    None: {
      playerAnimation: StickManAnimation.WallHangR,
      vX: 0,
      vY: 0,
      startAnimation: StickManAnimation.SJumpR,
      endAnimation: StickManAnimation.DropR,
    },
  },
  ClimbC: {
    Forward: {
      playerAnimation: StickManAnimation.ClimbC,
      vX: 0,
      vY: -1,
      startAnimation: StickManAnimation.SJumpR,
      endAnimation: StickManAnimation.DropC,
    },
    Reverse: {
      playerAnimation: StickManAnimation.ClimbC,
      vX: 0,
      vY: 1,
      startAnimation: StickManAnimation.DropC,
      endAnimation: StickManAnimation.DropC,
    },
    None: {
      playerAnimation: StickManAnimation.WallHangC,
      vX: 0,
      vY: 0,
    },
  },
  ClimbL: {
    Forward: {
      playerAnimation: StickManAnimation.ClimbL,
      vX: 0,
      vY: -1,
      startAnimation: StickManAnimation.SJumpL,
      endAnimation: StickManAnimation.DropL,
    },
    Reverse: {
      playerAnimation: StickManAnimation.ClimbL,
      vX: 0,
      vY: 1,
      startAnimation: StickManAnimation.DropL,
      endAnimation: StickManAnimation.DropL,
    },
    None: {
      playerAnimation: StickManAnimation.WallHangL,
      vX: 0,
      vY: 0,
      startAnimation: StickManAnimation.SJumpL,
      endAnimation: StickManAnimation.DropL,
    },
  },
  Attack: {
    Forward: {
      playerAnimation: StickManAnimation.AttackR,
      vX: 0,
      vY: 0,
    },
    Reverse: {
      playerAnimation: StickManAnimation.AttackL,
      vX: 0,
      vY: 0,
    },
    None: {
      playerAnimation: StickManAnimation.AttackIdle,
      vX: 0,
      vY: 0,
    },
  },
  Jump: {
    Forward: {
      playerAnimation: StickManAnimation.JumpR,
      vX: 1,
      vY: 0,
    },
    Reverse: {
      playerAnimation: StickManAnimation.JumpL,
      vX: -1,
      vY: 0,
    },
    None: {
      playerAnimation: StickManAnimation.JumpL,
      vX: 0,
      vY: 0,
    },
  },
  Fall: {
    None: {
      playerAnimation: StickManAnimation.Fall,
      vX: 0,
      vY: 1,
    },
  },
  FallEnd: {
    Forward: {
      playerAnimation: StickManAnimation.DropC,
      vX: 0,
      vY: 0,
    },
    Reverse: {
      playerAnimation: StickManAnimation.FallEnd,
      vX: 0,
      vY: 0,
    },
  },
  Angel: {
    None: {
      playerAnimation: StickManAnimation.Angel,
      vX: 0,
      vY: -1,
    },
  },
};
