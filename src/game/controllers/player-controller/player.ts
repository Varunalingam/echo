import { StickMan } from "../../game-objects/stick-man/stick-man.ts";
import { type PlayerMovement } from "./types.ts";
import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { StickManAction, StickManDirection } from "../../game-objects/stick-man/types.ts";
import {
  type PassThroughPartProps,
  PassThroughPartType,
} from "../../game-objects/physics-part/types.ts";
import type { PhysicsPart } from "../../game-objects/physics-part/physics-part.ts";

export class Player {
  private readonly player: StickMan;
  private readonly playerMovement: PlayerMovement[] = [];
  private isMain: boolean = true;
  private readonly startFrame: number;
  private endFrame: number;
  private readonly startX: number;
  private readonly startY: number;
  private scene: BaseScene;
  private passThroughPart?: PhysicsPart;
  private readonly playerGravity: number;

  constructor(
    time: number,
    scene: BaseScene,
    startX: number,
    startY: number,
    playerSpeed: number,
    playerGravity: number,
  ) {
    this.scene = scene;
    this.player = new StickMan(
      scene,
      startX * this.scene.mapController.scale,
      startY * this.scene.mapController.scale,
      this.scene.mapController.scale,
      playerSpeed * this.scene.mapController.scale,
    );
    this.startX = startX * this.scene.mapController.scale;
    this.startY = startY * this.scene.mapController.scale;
    this.startFrame = time;
    this.endFrame = time;

    this.playerMovement.push({
      action: StickManAction.Walk,
      direction: StickManDirection.None,
      time,
    });

    this.scene.mapController.addCollider(this.player);

    this.playerGravity = playerGravity;
    this.player.setGravityY(this.scene.mapController.scale * playerGravity);

    this.scene.mapController.checkPassThroughOverlap(
      this.player,
      (_object1, climbTarget) => {
        if (this.isPreviousActionClimbing() && climbTarget !== this.passThroughPart) {
          const previousDirection = this.playerMovement[this.playerMovement.length - 1].direction;
          const top =
            (climbTarget as PhysicsPart).cellY < this.passThroughPart!.cellY
              ? (climbTarget as PhysicsPart)
              : this.passThroughPart;
          const bottom =
            (climbTarget as PhysicsPart).cellY < this.passThroughPart!.cellY
              ? this.passThroughPart
              : (climbTarget as PhysicsPart);

          if (previousDirection === StickManDirection.Forward) {
            if (top !== this.passThroughPart) {
              this.passThroughPart = top;
              this.player.setX(top!.props?.startUp.x);
              this.player.setY(top!.props?.startUp.y);
            }
          } else if (previousDirection === StickManDirection.Reverse) {
            if (bottom !== this.passThroughPart) {
              this.passThroughPart = bottom;
              this.player.setX(bottom!.props?.startDown.x);
              this.player.setY(bottom!.props?.startDown.y);
            }
          }
        } else if (this.isPreviousActionClimbing()) {
        } else {
          this.passThroughPart = climbTarget as PhysicsPart;
        }
      },
      this,
    );
  }

  private isPreviousActionClimbing(): boolean {
    const previousAction = this.playerMovement[this.playerMovement.length - 1];
    return (
      previousAction.action === StickManAction.ClimbL ||
      previousAction.action === StickManAction.ClimbC ||
      previousAction.action === StickManAction.ClimbR
    );
  }

  private findOverlapCallback(): boolean {
    if (this.passThroughPart !== undefined) {
      const overlap = this.scene.physics.overlap(this.player, this.passThroughPart);
      if (!overlap) this.passThroughPart = undefined;
      return overlap;
    }
    return false;
  }

  private getClimbAction(): StickManAction {
    // @ts-ignore
    const { type }: PassThroughPartProps = this.passThroughPart.props;
    return type === PassThroughPartType.ClimbL
      ? StickManAction.ClimbL
      : type === PassThroughPartType.ClimbR
        ? StickManAction.ClimbR
        : StickManAction.ClimbC;
  }

  private isWithinBounds(climbDirection: StickManDirection): boolean {
    // @ts-ignore
    const { startUp, startDown }: PassThroughPartProps = this.passThroughPart.props;

    const bounds =
      (climbDirection === StickManDirection.Forward &&
        this.player.getWorldPoint().distance(startUp) <= this.scene.mapController.scale / 2) ||
      (climbDirection === StickManDirection.Reverse &&
        this.player.getWorldPoint().distance(startDown) <= this.scene.mapController.scale / 2);

    if (!this.isPreviousActionClimbing() && bounds) {
      this.player.setX(climbDirection === StickManDirection.Forward ? startUp.x : startDown.x);
      this.player.setY(climbDirection === StickManDirection.Forward ? startUp.y : startDown.y);
    }

    return this.isPreviousActionClimbing() || bounds;
  }

  private isClimbingDone(climbDirection: StickManDirection): boolean {
    if (!this.isPreviousActionClimbing()) {
      return false;
    }
    // @ts-ignore
    const { targetUp, targetDown }: PassThroughPartProps = this.passThroughPart.props;
    if (
      climbDirection === StickManDirection.Forward &&
      this.player.getWorldPoint().distance(targetUp) < this.scene.mapController.scale / 2
    ) {
      this.player.setX(targetUp.x);
      this.player.setY(targetUp.y);
      return true;
    } else if (
      climbDirection === StickManDirection.Reverse &&
      this.player.getWorldPoint().distance(targetDown) < this.scene.mapController.scale / 2
    ) {
      this.player.setX(targetDown.x);
      this.player.setY(targetDown.y);
      return true;
    }
    return false;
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
    this.findOverlapCallback();
    this.update(time);
  }

  update(time: number) {
    const isClimbTargetOverlap = this.findOverlapCallback();
    const inputAction = this.scene.inputController.inputAction;

    if (this.isMain && inputAction !== undefined && inputAction !== null) {
      const climbDirection =
        !inputAction.UP && !inputAction.DOWN && !inputAction.JUMP && !inputAction.CROUCH
          ? StickManDirection.None
          : inputAction.UP || inputAction.JUMP
            ? StickManDirection.Forward
            : StickManDirection.Reverse;

      const isWithinBounds = isClimbTargetOverlap && this.isWithinBounds(climbDirection);

      const isClimbingDone = isClimbTargetOverlap && this.isClimbingDone(climbDirection);

      const climbMovement: PlayerMovement = {
        action: !isClimbingDone && isWithinBounds ? this.getClimbAction() : StickManAction.Walk,
        direction: !isClimbingDone ? climbDirection : StickManDirection.None,
        time: time,
      };

      this.player.setGravityY(
        isWithinBounds ? 0 : this.scene.mapController.scale * this.playerGravity,
      );

      const movement: PlayerMovement = isWithinBounds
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
