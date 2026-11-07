import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { type InputAction, Inputs, type InputState } from "./types.ts";
import { inputConfiguration } from "./configurations.ts";

export class InputController {
  private readonly scene: BaseScene;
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

  constructor(scene: BaseScene) {
    this.scene = scene;
  }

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
