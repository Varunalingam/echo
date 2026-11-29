/**
 * @file Test scene implementation demonstrating player mechanics and echo replays.
 *
 * Integrates {@link BaseScene}, {@link MapController}, and {@link PlayerController} to create
 * an interactive testing environment with platforms, ladders, and elapsed time HUD.
 */

import { mapConfig, sprites } from "./configurations.ts";
import { BaseScene } from "../base-scene/base-scene.ts";
import { PlayerController } from "../../controllers/player-controller/player-controller.ts";
import Phaser from "phaser";

/**
 * Interactive test scene showcasing player movement, time-loop echo recording,
 * ladder climbing mechanics, and level collisions.
 */
export class TestScene extends BaseScene {
  /** Player controller managing main and echo players. */
  playerController: PlayerController;

  /** On-screen HUD text displaying elapsed simulation time in seconds. */
  timerText?: Phaser.GameObjects.Text;

  /**
   * Initializes the test scene with predefined sprites, map bounds (100px scale, 10x6 grid),
   * and a {@link PlayerController} configured at grid position (1, 4).
   */
  constructor() {
    super(sprites, mapConfig(), 100, 10, 6);
    this.playerController = new PlayerController(this, 1, 4, 1, 10, 3);
  }

  /**
   * Lifecycle create hook. Builds map cells, initializes players, and adds HUD text.
   */
  create() {
    this.mapController.create();
    this.playerController.create();
    this.timerText = this.add.text(0, 0, "Timer: 0s", {
      fontSize: 10,
      fontFamily: "Arial",
      color: "black",
    });
  }

  /**
   * Lifecycle update hook. Updates input, delegates to player controller, and refreshes the timer display.
   *
   * @param time - Current time in milliseconds.
   * @param delta - Elapsed time since the last frame in milliseconds.
   */
  update(time: number, delta: number) {
    super.update(time, delta);
    this.playerController.update(time, delta);
    this.timerText?.setText("Timer: " + Math.trunc(time / 1000) + "s");
  }
}
