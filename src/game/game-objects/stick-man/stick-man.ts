/**
 * @file StickMan player character sprite entity.
 *
 * Implements Arcade physics sprite initialization, bounding box sizing,
 * animation creation, and state-machine transitions between locomotion, jumping, crouching,
 * climbing, attacking, and falling states.
 */

import type { Scene } from "phaser";
import * as Phaser from "phaser";
import { Sprite } from "../../utils/sprite/types.ts";
import {
  StickManAction,
  StickManAnimation,
  StickManDirection,
  type StickManMovement,
} from "./types.ts";
import { animations, playerMovement } from "./configurations.ts";
import { spriteProperties } from "../../utils/sprite/configurations.ts";
import { createSpriteAnimations } from "../../utils/sprite/functions.ts";

/**
 * StickMan player character game object.
 *
 * Manages the character's physics arcade sprite, dimensions, animations,
 * and state transitions based on player movement commands.
 */
export class StickMan extends Phaser.Physics.Arcade.Sprite {
  /** Base movement speed multiplier applied to directional velocities. */
  private readonly speed: number;

  /** Previous movement action, used to determine start/end animation transitions. */
  private previousAction: StickManAction = StickManAction.Walk;

  /** Previous movement direction, used to detect directional changes or redundant calls. */
  private previousDirection: StickManDirection = StickManDirection.None;

  /**
   * Initializes a new StickMan sprite instance.
   *
   * @param scene - The Phaser Scene to which this sprite belongs.
   * @param startX - The initial horizontal world position.
   * @param startY - The initial vertical world position.
   * @param scale - The display width and height for scaling the sprite.
   * @param playerSpeed - The base movement speed factor.
   */
  constructor(scene: Scene, startX: number, startY: number, scale: number, playerSpeed: number) {
    super(scene, startX, startY, Sprite.StickMan);
    scene.physics.add.existing(this);
    scene.add.existing(this);
    this.setDisplaySize(scale, scale);
    this.speed = playerSpeed;
    this.setBodySize(
      spriteProperties.StickMan.frameWidth! * 0.5,
      spriteProperties.StickMan.frameHeight!,
      true,
    );
    createSpriteAnimations(this.anims, animations);
    this.play(StickManAnimation.Idle);
  }

  /**
   * Executes a movement command, triggering corresponding animation transitions and updating velocity.
   *
   * - Redundant movement calls with identical action and direction are ignored.
   * - Direction changes within the same action play the target animation directly.
   * - Transitions between different actions play or chain defined start/end transition animations.
   * - Transitions originating from a Jump action chain subsequent animations instead of interrupting with immediate play.
   *
   * @param movement - The target action and direction to transition into.
   * @param movement.action - The stickman action (e.g. Walk, Run, Jump, Crouch).
   * @param movement.direction - The movement direction (Forward, Reverse, None).
   */
  movement({ action, direction }: StickManMovement) {
    if (this.previousAction === action && this.previousDirection === direction) {
      return;
    }

    if (this.previousAction == action) {
      this.play(playerMovement[action][direction].playerAnimation);
    } else if (
      playerMovement[this.previousAction][this.previousDirection].endAnimation !== undefined
    ) {
      if (playerMovement[action][direction].startAnimation !== undefined) {
        if (this.previousAction === StickManAction.Jump) {
          this.chain(playerMovement[this.previousAction][this.previousDirection].endAnimation!)
            .chain(playerMovement[action][direction].startAnimation!)
            .chain(playerMovement[action][direction].playerAnimation);
        } else {
          this.play(playerMovement[this.previousAction][this.previousDirection].endAnimation!)
            .chain(playerMovement[action][direction].startAnimation!)
            .chain(playerMovement[action][direction].playerAnimation);
        }
      } else {
        if (this.previousAction === StickManAction.Jump) {
          this.chain(
            playerMovement[this.previousAction][this.previousDirection].endAnimation!,
          ).chain(playerMovement[action][direction].playerAnimation);
        } else {
          this.play(
            playerMovement[this.previousAction][this.previousDirection].endAnimation!,
          ).chain(playerMovement[action][direction].playerAnimation);
        }
      }
    } else if (playerMovement[action][direction].startAnimation !== undefined) {
      if (this.previousAction === StickManAction.Jump) {
        this.chain(playerMovement[action][direction].startAnimation!).chain(
          playerMovement[action][direction].playerAnimation,
        );
      } else {
        this.play(playerMovement[action][direction].startAnimation!).chain(
          playerMovement[action][direction].playerAnimation,
        );
      }
    } else {
      if (this.previousAction === StickManAction.Jump) {
        this.chain(playerMovement[action][direction].playerAnimation);
      } else {
        this.play(playerMovement[action][direction].playerAnimation);
      }
    }

    this.setVelocity(
      playerMovement[action][direction].vX * this.speed,
      playerMovement[action][direction].vY * this.speed,
    );

    this.previousAction = action;
    this.previousDirection = direction;
  }
}
