import { StickMan } from "../../game-objects/stick-man/stick-man.ts";
import { type ClimbTargetProperties, ClimbTargetType, type PlayerMovement } from "./types.ts";
import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { StickManAction, StickManDirection } from "../../game-objects/stick-man/types.ts";
import Phaser from "phaser";
import type { InputAction } from "../input-controller/types.ts";

export class Player {
  private player: StickMan;
  private playerMovement: PlayerMovement[] = [];
  private isMain: boolean = true;
  private startFrame: number;
  private endFrame: number;
  private startX: number;
  private startY: number;
  private climbTargetProperties?: ClimbTargetProperties;
  private scene: BaseScene;
  private climbTarget?: Phaser.Physics.Arcade.Body;

  constructor(
    time: number,
    scene: BaseScene,
    startX: number,
    startY: number,
    scale: number,
    playerSpeed: number,
    climbTargets: Phaser.GameObjects.GameObject[],
  ) {
    this.scene = scene;
    this.player = new StickMan(scene, startX, startY, scale, playerSpeed);
    this.startX = startX;
    this.startY = startY;
    this.startFrame = time;
    this.endFrame = time;
    this.playerMovement.push({
      action: StickManAction.Walk,
      direction: StickManDirection.None,
      time,
    });

    climbTargets.forEach((climbTarget) => {
      scene.physics.add.overlap(
        climbTarget,
        this.player,
        (object1) => {
          // @ts-ignore
          this.climbTargetProperties = climbTarget.props;
          this.climbTarget = object1 as Phaser.Physics.Arcade.Body;
          this.player.setX(this.climbTarget.x);
        },
        undefined,
        this,
      );
    });
  }

  makePlayerSecondary(time: number) {
    this.endFrame = time;
    this.playerMovement.push({
      action: this.playerMovement[this.playerMovement.length - 1].action,
      direction: StickManDirection.None,
      time,
    });
    this.isMain = false;
    this.player.setPosition(this.startX, this.startY);
    this.update(time);
  }

  withinClimbTargetBounds(): boolean {
    if (this.climbTargetProperties === undefined || this.climbTargetProperties === null) {
      return false;
    }

    const climbState = this.scene.physics.overlap(this.climbTarget!, this.player);
    if (!climbState) {
      this.climbTargetProperties = undefined;
      this.climbTarget = undefined;
    }

    return climbState;
  }

  isPreviouslyClimbing(): boolean {
    return (
      this.playerMovement[this.playerMovement.length - 1].action === StickManAction.ClimbR ||
      this.playerMovement[this.playerMovement.length - 1].action === StickManAction.ClimbC ||
      this.playerMovement[this.playerMovement.length - 1].action === StickManAction.ClimbL
    );
  }

  climbAction(): StickManAction {
    return this.climbTargetProperties!.climbTarget === ClimbTargetType.LEFT
      ? StickManAction.ClimbL
      : this.climbTargetProperties!.climbTarget === ClimbTargetType.CENTER
        ? StickManAction.ClimbC
        : StickManAction.ClimbR;
  }

  update(time: number, inputAction?: InputAction) {
    if (this.isMain && inputAction !== undefined && inputAction !== null) {
      const isPreviouslyClimbing = this.isPreviouslyClimbing();

      const climbDirection =
        !inputAction.UP && !inputAction.DOWN && !inputAction.JUMP && !inputAction.CROUCH
          ? StickManDirection.None
          : inputAction.UP || inputAction.JUMP
            ? StickManDirection.Forward
            : StickManDirection.Reverse;

      const isWithinBounds = this.withinClimbTargetBounds();

      const climbMovement: PlayerMovement = {
        action: isWithinBounds ? this.climbAction() : StickManAction.Walk,
        direction: isWithinBounds ? climbDirection : StickManDirection.None,
        time: time,
      };

      if (!isWithinBounds) {
        if (climbDirection === StickManDirection.Forward) {
          this.player.setVelocityY(-1);
        } else if (climbDirection === StickManDirection.Reverse) {
          this.player.setVelocityY(1);
        } else {
          this.player.setVelocityY(0);
        }
      }

      const movement: PlayerMovement =
        isWithinBounds || isPreviouslyClimbing
          ? climbMovement
          : {
              action: inputAction.JUMP
                ? StickManAction.Jump
                : inputAction.RUN
                  ? StickManAction.Run
                  : inputAction.ATTACK
                    ? StickManAction.Attack
                    : inputAction.CROUCH
                      ? StickManAction.Crouch
                      : StickManAction.Walk,
              direction:
                !inputAction.LEFT && !inputAction.RIGHT
                  ? StickManDirection.None
                  : inputAction.RIGHT
                    ? StickManDirection.Forward
                    : StickManDirection.Reverse,
              time: time,
            };

      if (
        this.playerMovement[this.playerMovement.length - 1].action !== movement.action ||
        this.playerMovement[this.playerMovement.length - 1].direction !== movement.direction
      ) {
        this.playerMovement.push(movement);
        this.player.movement(movement);
      }
      return;
    }

    time = time - this.endFrame;

    if (
      this.playerMovement[0].time !== this.endFrame &&
      this.playerMovement[1].time - this.startFrame <= time
    ) {
      this.playerMovement.push(this.playerMovement.shift()!);
    }
    this.player.movement(this.playerMovement[0]);
  }

  destroy() {
    this.player.destroy();
  }
}
