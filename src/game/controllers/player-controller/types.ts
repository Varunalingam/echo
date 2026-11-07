import type { StickManMovement } from "../../game-objects/stick-man/types.ts";
import Phaser from "phaser";

export type PlayerMovement = StickManMovement & { time: number };

export const ClimbTargetType = {
  LEFT: "LEFT",
  RIGHT: "RIGHT",
  CENTER: "CENTER",
};

export type ClimbTargetType = (typeof ClimbTargetType)[keyof typeof ClimbTargetType];

export type ClimbTargetProperties = {
  start: Phaser.Math.Vector2;
  end: Phaser.Math.Vector2;
  climbTarget: ClimbTargetType;
};
