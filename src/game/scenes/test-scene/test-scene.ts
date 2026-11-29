import { mapConfig, sprites } from "./configurations.ts";
import { BaseScene } from "../base-scene/base-scene.ts";
import { PlayerController } from "../../controllers/player-controller/player-controller.ts";
import Phaser from "phaser";

export class TestScene extends BaseScene {
  playerController: PlayerController;
  timerText?: Phaser.GameObjects.Text;
  constructor() {
    super(sprites, mapConfig(), 100, 10, 6);
    this.playerController = new PlayerController(this, 1, 4, 1, 10, 3);
  }

  create() {
    this.mapController.create();

    this.playerController.create();
    this.timerText = this.add.text(0, 0, "Timer: 0s", {
      fontSize: 10,
      fontFamily: "Arial",
      color: "black",
    });
  }

  update(time: number, delta: number) {
    super.update(time, delta);
    this.playerController.update(time, delta);
    this.timerText?.setText("Timer: " + Math.trunc(time / 1000) + "s");
  }
}
