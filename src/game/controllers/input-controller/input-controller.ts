/**
 * @file Keyboard input manager and polling controller.
 *
 * Captures low-level Phaser keyboard events, handles single-press versus continuous
 * key holds, and exposes high-level {@link InputAction} flags for player controllers.
 */

import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { type InputAction, Inputs, type InputState } from "./types.ts";
import { inputConfiguration } from "./configurations.ts";

/**
 * Manages keyboard inputs for a scene, translating raw keyboard events into
 * normalized boolean action flags accessible via {@link inputAction}.
 */
export class InputController {
  /** Reference to the hosting scene. */
  private readonly scene: BaseScene;

  /** Current frame's active input states for each recognized action. */
  readonly inputAction: InputAction = {
    LEFT: false,
    RIGHT: false,
    UP: false,
    DOWN: false,
    JUMP: false,
    CROUCH: false,
    ACTION: false,
    RUN: false,
    ATTACK: false,
  };

  /** Registered keyboard keys and edge-detection state for non-continuous actions. */
  private inputState: InputState = {
    ACTION: { keys: [], state: {} },
    ATTACK: { keys: [], state: {} },
    CROUCH: { keys: [], state: {} },
    DOWN: { keys: [], state: {} },
    JUMP: { keys: [], state: {} },
    LEFT: { keys: [], state: {} },
    RIGHT: { keys: [], state: {} },
    RUN: { keys: [], state: {} },
    UP: { keys: [], state: {} },
  };

  /**
   * Initializes the input controller for the given scene.
   *
   * @param scene - The hosting BaseScene instance.
   */
  constructor(scene: BaseScene) {
    this.scene = scene;
  }

  /**
   * Registers Phaser key listeners based on {@link inputConfiguration} and
   * binds global hotkeys (such as ESC for `toggle-pause`).
   */
  preload() {
    Inputs.forEach((input) => {
      inputConfiguration[input].keycodes.forEach((keycode) => {
        this.inputState[input].keys.push(this.scene.input.keyboard!.addKey(keycode));
      });
      this.inputState[input].state.nonContinuous = !inputConfiguration[input].continuous
        ? false
        : undefined;
    });

    this.scene.input.keyboard!.on("keydown-ESC", () => {
      this.scene.events.emit("toggle-pause");
    });
  }

  /**
   * Polls registered keyboard keys and updates {@link inputAction} booleans.
   * Enforces single-frame activation for non-continuous inputs (e.g. Jump, Action).
   */
  update() {
    Inputs.forEach((input) => {
      const keyDown =
        this.inputState[input].keys.findIndex((key) => {
          return key.isDown;
        }) !== -1;

      if (this.inputState[input].state.nonContinuous === undefined) {
        this.inputAction[input] = keyDown;
        return;
      }

      this.inputAction[input] = false;

      if (this.inputState[input].state.nonContinuous) {
        this.inputState[input].state.nonContinuous = keyDown;
      } else if (keyDown) {
        this.inputState[input].state.nonContinuous = true;
        this.inputAction[input] = true;
      }
    });
  }
}
