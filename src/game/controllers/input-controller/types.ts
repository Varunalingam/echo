import Phaser from "phaser";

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

export type InputAction = Record<Input, boolean>;

export type InputConfiguration = Record<Input, { keycodes: number[]; continuous: boolean }>;

export type InputState = Record<
  Input,
  { keys: Phaser.Input.Keyboard.Key[]; state: { nonContinuous?: boolean } }
>;
