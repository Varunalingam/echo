/**
 * @file Type definitions for the StickMan entity.
 *
 * Defines animation identifiers, locomotion and combat actions, directional enums,
 * and movement intent objects consumed by the StickMan sprite and player controller.
 */

/**
 * Enumeration of all registered StickMan animation sequence keys.
 */
export const StickManAnimation = {
  WalkL: "WalkL",
  WalkR: "WalkR",
  RunL: "RunL",
  RunR: "RunR",
  JumpL: "JumpL",
  JumpR: "JumpR",
  EndCrouchL: "EndCrouchL",
  StartCrouchL: "StartCrouchL",
  StartCrouchR: "StartCrouchR",
  EndCrouchR: "EndCrouchR",
  WallHangL: "WallHangL",
  WallHangR: "WallHangR",
  WallHangC: "WallHangC",
  Idle: "Idle",
  CrouchL: "CrouchL",
  CrouchR: "CrouchR",
  ClimbL: "ClimbL",
  ClimbC: "ClimbC",
  ClimbR: "ClimbR",
  AttackL: "AttackL",
  AttackR: "AttackR",
  SJumpL: "SJumpL",
  DropL: "DropL",
  SJumpR: "SJumpR",
  DropR: "DropR",
  CrouchIdle: "CrouchIdle",
  DropC: "DropC",
  AttackIdle: "AttachIdle",
  Fall: "Fall",
  FallEnd: "FallEnd",
  Angel: "Angel",
} as const;
export type StickManAnimation = (typeof StickManAnimation)[keyof typeof StickManAnimation];

/**
 * High-level actions executed by the StickMan character.
 */
export const StickManAction = {
  Walk: "Walk",
  Run: "Run",
  Jump: "Jump",
  Crouch: "Crouch",
  ClimbL: "ClimbL",
  ClimbR: "ClimbR",
  ClimbC: "ClimbC",
  Attack: "Attack",
  Fall: "Fall",
  FallEnd: "FallEnd",
  Angel: "Angel",
} as const;
export type StickManAction = (typeof StickManAction)[keyof typeof StickManAction];

/**
 * Facing and movement directions.
 */
export const StickManDirection = {
  /** Facing or moving to the right. */
  Forward: "Forward",
  /** Facing or moving to the left. */
  Reverse: "Reverse",
  /** Stationary / neutral orientation. */
  None: "None",
};
export type StickManDirection = (typeof StickManDirection)[keyof typeof StickManDirection];

/**
 * Pair of action and direction indicating a discrete movement state.
 */
export type StickManMovement = {
  /** Target character action. */
  action: StickManAction;
  /** Movement or facing direction. */
  direction: StickManDirection;
};
