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

export const StickManDirection = {
  // Right / Forward
  Forward: "Forward",
  // Left / Reverse
  Reverse: "Reverse",
  None: "None",
};
export type StickManDirection = (typeof StickManDirection)[keyof typeof StickManDirection];

export type StickManMovement = {
  action: StickManAction;
  direction: StickManDirection;
};
