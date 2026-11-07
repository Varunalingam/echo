import { sprites } from "./configurations.ts";
import { BaseScene } from "../base-scene/base-scene.ts";
import { PlayerController } from "../../controllers/player-controller/player-controller.ts";
import { ClimbTargetType } from "../../controllers/player-controller/types.ts";
import Phaser from "phaser";

export class TestScene extends BaseScene {
  playerController: PlayerController;
  timerText?: Phaser.GameObjects.Text;
  constructor() {
    super(sprites);
    this.playerController = new PlayerController(this.inputController, this, 100, 100, 100, 50, 3);
  }

  create() {
    const climbTarget = this.add.rectangle(400, 300, 100, 400);
    // @ts-ignore
    climbTarget.props = {
      start: new Phaser.Math.Vector2(400, 300),
      end: new Phaser.Math.Vector2(400, 700),
      climbTarget: ClimbTargetType.CENTER,
    };
    this.physics.add.existing(climbTarget);

    this.playerController.create([climbTarget]);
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
