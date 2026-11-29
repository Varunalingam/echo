/**
 * @file Default keyboard key mappings and input configurations.
 *
 * Maps each {@link Input} action to physical keyboard keys (WASD, arrow keys, modifiers)
 * and determines continuous vs single-press triggering behavior.
 */

import Phaser from "phaser";
import type { InputConfig } from "./types.ts";

/**
 * Default keyboard binding configurations for game actions.
 *
 * - Directional movements (UP, DOWN, LEFT, RIGHT), CROUCH, ATTACK, and RUN are continuous.
 * - JUMP and ACTION (echo clone spawn) are non-continuous (trigger once per press).
 */
export const inputConfiguration: InputConfig = {
  UP: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.W, Phaser.Input.Keyboard.KeyCodes.UP],
    continuous: true,
  },
  DOWN: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.S, Phaser.Input.Keyboard.KeyCodes.DOWN],
    continuous: true,
  },
  LEFT: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.A, Phaser.Input.Keyboard.KeyCodes.LEFT],
    continuous: true,
  },
  RIGHT: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.D, Phaser.Input.Keyboard.KeyCodes.RIGHT],
    continuous: true,
  },
  JUMP: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.SPACE],
    continuous: false,
  },
  ACTION: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.E, Phaser.Input.Keyboard.KeyCodes.ALT],
    continuous: false,
  },
  CROUCH: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.C, Phaser.Input.Keyboard.KeyCodes.CTRL],
    continuous: true,
  },
  ATTACK: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.F, Phaser.Input.Keyboard.KeyCodes.ENTER],
    continuous: true,
  },
  RUN: {
    keycodes: [Phaser.Input.Keyboard.KeyCodes.SHIFT],
    continuous: true,
  },
};
