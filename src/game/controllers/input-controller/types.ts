/**
 * @file Type definitions and constants for keyboard input handling.
 *
 * Defines abstract input actions, key code mappings, and internal tracking state
 * for continuous and single-trigger keyboard events.
 */

import Phaser from "phaser";

/**
 * Normalized input action keys.
 */
export const Input = {
  LEFT: "LEFT",
  RIGHT: "RIGHT",
  UP: "UP",
  DOWN: "DOWN",
  JUMP: "JUMP",
  CROUCH: "CROUCH",
  ACTION: "ACTION",
  RUN: "RUN",
  ATTACK: "ATTACK",
} as const;

export type Input = (typeof Input)[keyof typeof Input];

/**
 * Ordered list of all registered input identifiers.
 */
export const Inputs: Input[] = [
  Input.LEFT,
  Input.RIGHT,
  Input.UP,
  Input.DOWN,
  Input.ATTACK,
  Input.ACTION,
  Input.CROUCH,
  Input.RUN,
  Input.JUMP,
] as const;

/**
 * Map of active state booleans for each normalized input action.
 */
export type InputAction = Record<Input, boolean>;

/**
 * Configuration mapping each {@link Input} to associated hardware keycodes and repetition behavior.
 */
export type InputConfig = Record<Input, { keycodes: number[]; continuous: boolean }>;

/**
 * Internal tracking state holding instantiated Phaser keyboard keys and debounce status.
 */
export type InputState = Record<
  Input,
  { keys: Phaser.Input.Keyboard.Key[]; state: { nonContinuous?: boolean } }
>;
