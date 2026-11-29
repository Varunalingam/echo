/**
 * @file Type definitions for modular physics collision parts.
 *
 * Defines types for static collision boxes, pass-through interactive zones,
 * and vector coordinates for ladder entry and exit transitions.
 */

import Phaser from "phaser";

/**
 * Fundamental category of physics part: solid obstacle or pass-through trigger.
 */
export const PhysicsType = {
  Static: "Static",
  PassThrough: "PassThrough",
} as const;

export type PhysicsType = (typeof PhysicsType)[keyof typeof PhysicsType];

/**
 * Normalized bounding coordinates (0.0 to 1.0 relative to cell boundaries).
 */
type PhysicsPart = {
  /** Left normalized bound. */
  startX: number;
  /** Top normalized bound. */
  startY: number;
  /** Right normalized bound. */
  endX: number;
  /** Bottom normalized bound. */
  endY: number;
};

/**
 * Configuration descriptor for a basic static or pass-through physics collider.
 */
export type PhysicsPartConfig = {
  /** Category of physics behavior. */
  type: PhysicsType;
} & PhysicsPart;

/**
 * Climbing interaction styles supported by pass-through ladder parts.
 */
export const PassThroughPartType = {
  /** Left-facing climb animation. */
  ClimbL: "ClimbL",
  /** Right-facing climb animation. */
  ClimbR: "ClimbR",
  /** Center climb animation. */
  ClimbC: "ClimbC",
} as const;

export type PassThroughPartType = (typeof PassThroughPartType)[keyof typeof PassThroughPartType];

/**
 * Configuration descriptor specifically for interactive pass-through climbing parts.
 */
export type PassThroughPartConfig = PhysicsPart & {
  type: typeof PhysicsType.PassThrough;
  config: {
    /** Target coordinates snapped to upon reaching the top exit. */
    targetUp: {
      x: number;
      y: number;
    };
    /** Start threshold coordinates when entering from the bottom to climb up. */
    startUp: {
      x: number;
      y: number;
    };
    /** Target coordinates snapped to upon reaching the bottom exit. */
    targetDown: {
      x: number;
      y: number;
    };
    /** Start threshold coordinates when entering from the top to climb down. */
    startDown: {
      x: number;
      y: number;
    };
    /** Top boundary threshold indicating climb completion upward. */
    endUp: {
      x: number;
      y: number;
    };
    /** Bottom boundary threshold indicating climb completion downward. */
    endDown: {
      x: number;
      y: number;
    };
    /** Climbing style animation type. */
    type: PassThroughPartType;
  };
};

/**
 * Scaled world-space vectors and properties stored on an instantiated {@link PhysicsPart}.
 */
export type PassThroughPartProps = {
  targetUp: Phaser.Math.Vector2;
  startUp: Phaser.Math.Vector2;
  targetDown: Phaser.Math.Vector2;
  startDown: Phaser.Math.Vector2;
  endUp: Phaser.Math.Vector2;
  endDown: Phaser.Math.Vector2;
  type: PassThroughPartType;
};
