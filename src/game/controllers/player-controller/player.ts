/**
 * @file Player entity representing an active player or an echo clone.
 *
 * Implements trajectory recording during user-driven play, ladder climbing and snapping mechanics,
 * gravity management, and cyclical time-loop replay for secondary clones.
 */

import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import type { PhysicsPart } from "../../game-objects/physics-part/physics-part.ts";
import { PassThroughPartType } from "../../game-objects/physics-part/types.ts";
import { StickMan } from "../../game-objects/stick-man/stick-man.ts";
import { StickManAction, StickManDirection } from "../../game-objects/stick-man/types.ts";
import type { InputAction } from "../input-controller/types.ts";
import type { PlayerMovement } from "./types.ts";

/**
 * Represents a single player entity in the game.
 *
 * A Player can exist in one of two modes:
 * 1. **Primary (Active)**: Responsive to user input, records movement history,
 *    and handles real-time ladder climbing and ground physics.
 * 2. **Secondary (Echo / Ghost)**: Replays recorded movement sequences in a loop
 *    relative to the timeline of its original run, executing matching climbing
 *    and snapping behavior.
 */
export class Player {
  // ============================================================================
  // Properties
  // ============================================================================

  /** The visual and physical stick-man game object. */
  private readonly player: StickMan;

  /** Chronological history of movement states recorded during the primary run. */
  private readonly playerMovement: PlayerMovement[] = [];

  /** Whether this instance is the currently active, user-controlled player. */
  private isMain: boolean = true;

  /** Timestamp (frame) when this player was spawned. */
  private readonly startFrame: number;

  /** Timestamp (frame) when this player finished its active run and became secondary. */
  private endFrame: number;

  /** Initial spawn X-coordinate in scaled map units. */
  private readonly startX: number;

  /** Initial spawn Y-coordinate in scaled map units. */
  private readonly startY: number;

  /** Reference to the hosting scene. */
  private scene: BaseScene;

  /** Currently overlapped pass-through part (e.g. ladder), if any. */
  private passThroughPart?: PhysicsPart;

  /** Last known pass-through part, retained even if overlap momentarily clears at exit. */
  private lastPassThroughPart?: PhysicsPart;

  /** Gravity multiplier applied when player is not climbing. */
  private readonly playerGravity: number;

  // ============================================================================
  // Constructor & Lifecycle
  // ============================================================================

  /**
   * Creates a new Player instance.
   *
   * @param time - Initial spawn timestamp in milliseconds.
   * @param scene - The hosting BaseScene instance.
   * @param startX - Spawn grid X coordinate.
   * @param startY - Spawn grid Y coordinate.
   * @param playerSpeed - Base horizontal/vertical movement speed multiplier.
   * @param playerGravity - Base gravity multiplier applied to Arcade physics body.
   */
  constructor(
    time: number,
    scene: BaseScene,
    startX: number,
    startY: number,
    playerSpeed: number,
    playerGravity: number,
  ) {
    this.scene = scene;
    const scale = this.scene.mapController.scale;

    this.startX = startX * scale;
    this.startY = startY * scale;
    this.startFrame = time;
    this.endFrame = time;
    this.playerGravity = playerGravity;

    this.player = new StickMan(scene, this.startX, this.startY, scale, playerSpeed * scale);

    // Initial movement state (idle walk facing None)
    this.playerMovement.push({
      action: StickManAction.Walk,
      direction: StickManDirection.None,
      time,
    });

    this.setupPhysics();
  }

  /**
   * Destroys the underlying StickMan game object and frees resources.
   */
  destroy(): void {
    this.player.destroy();
  }

  // ============================================================================
  // State Transitions & Public Loop
  // ============================================================================

  /**
   * Transitions this player from the active user-controlled player into an echo/secondary player.
   * Records the final idle state, snaps the player back to its spawn position,
   * resets gravity and pass-through cache, and prepares the movement queue for replay.
   *
   * @param time - Timestamp in milliseconds when the transition occurred.
   */
  makePlayerSecondary(time: number): void {
    this.endFrame = time;
    const lastMovement = this.playerMovement[this.playerMovement.length - 1];

    this.playerMovement.push({
      action: lastMovement.action,
      direction: StickManDirection.None,
      time,
    });

    this.isMain = false;
    this.player.setPosition(this.startX, this.startY);
    this.player.setGravityY(this.scene.mapController.scale * this.playerGravity);
    this.passThroughPart = undefined;
    this.lastPassThroughPart = undefined;
    this.findOverlapCallback();
    this.update(time);
  }

  /**
   * Main per-frame update routine.
   * Routes update to active player input handling or secondary replay loop.
   *
   * @param time - Current time in milliseconds.
   */
  update(time: number): void {
    const isClimbTargetOverlap = this.findOverlapCallback();
    const inputAction = this.scene.inputController.inputAction;

    if (this.isMain && inputAction !== undefined && inputAction !== null) {
      this.updateActivePlayer(time, isClimbTargetOverlap, inputAction);
    } else {
      this.updateReplayPlayer(time, isClimbTargetOverlap);
    }
  }

  // ============================================================================
  // Primary (Active) Player Logic
  // ============================================================================

  /**
   * Processes player inputs, checks ladder climbing conditions, updates gravity,
   * and records/applies new movement actions for the active player.
   *
   * @param time - Current frame timestamp in milliseconds.
   * @param isClimbTargetOverlap - Whether player overlaps a climbable pass-through zone.
   * @param inputAction - Current active keyboard inputs.
   */
  private updateActivePlayer(
    time: number,
    isClimbTargetOverlap: boolean,
    inputAction: InputAction,
  ): void {
    const climbDirection = this.resolveClimbDirection(inputAction);
    const isWithinBounds = isClimbTargetOverlap && this.isWithinBounds(climbDirection);
    const isClimbingDone = isClimbTargetOverlap && this.isClimbingDone(climbDirection);

    // Disable gravity while actively on a ladder, restore default gravity otherwise
    this.player.setGravityY(
      isWithinBounds ? 0 : this.scene.mapController.scale * this.playerGravity,
    );

    const movement: PlayerMovement = isWithinBounds
      ? {
          action: !isClimbingDone ? this.getClimbAction() : StickManAction.Walk,
          direction: !isClimbingDone ? climbDirection : StickManDirection.None,
          time,
        }
      : this.resolveGroundMovement(inputAction, time);

    this.recordAndApplyMovement(movement);
  }

  /**
   * Resolves standard ground/air movement (Jump, Run, Attack, Crouch, Walk, Left, Right) from inputs.
   *
   * @param inputAction - Active input flags.
   * @param time - Current timestamp in milliseconds.
   * @returns Resolved player movement state.
   */
  private resolveGroundMovement(inputAction: InputAction, time: number): PlayerMovement {
    const action = inputAction.JUMP
      ? StickManAction.Jump
      : inputAction.RUN
        ? StickManAction.Run
        : inputAction.ATTACK
          ? StickManAction.Attack
          : inputAction.CROUCH
            ? StickManAction.Crouch
            : StickManAction.Walk;

    const direction =
      !inputAction.LEFT && !inputAction.RIGHT
        ? StickManDirection.None
        : inputAction.RIGHT
          ? StickManDirection.Forward
          : StickManDirection.Reverse;

    return { action, direction, time };
  }

  /**
   * Resolves the desired climb direction based on vertical user inputs.
   *
   * @param inputAction - Active input flags.
   * @returns Climb direction (Forward = Up, Reverse = Down, None).
   */
  private resolveClimbDirection(inputAction: InputAction): StickManDirection {
    const hasVerticalInput =
      inputAction.UP || inputAction.DOWN || inputAction.JUMP || inputAction.CROUCH;

    if (!hasVerticalInput) {
      return StickManDirection.None;
    }

    return inputAction.UP || inputAction.JUMP
      ? StickManDirection.Forward
      : StickManDirection.Reverse;
  }

  /**
   * Records the movement to history and updates the StickMan sprite if the state changed.
   *
   * @param movement - New movement state to apply.
   */
  private recordAndApplyMovement(movement: PlayerMovement): void {
    const lastMovement = this.playerMovement[this.playerMovement.length - 1];

    if (lastMovement.action !== movement.action || lastMovement.direction !== movement.direction) {
      this.playerMovement.push(movement);
      this.player.movement(movement);
    }
  }

  // ============================================================================
  // Secondary (Echo / Ghost) Replay Logic
  // ============================================================================

  /**
   * Updates replay playback for a secondary player by rotating through recorded movements
   * relative to its elapsed run timeline, executing climbing snapping and gravity management.
   *
   * @param time - Current frame timestamp in milliseconds.
   * @param isClimbTargetOverlap - Whether clone currently overlaps a climbable element.
   */
  private updateReplayPlayer(time: number, isClimbTargetOverlap: boolean): void {
    const elapsedSinceEnd = time - this.endFrame;

    const previousMovement = this.playerMovement[0];
    const wasClimbing = this.isClimbingAction(previousMovement.action);

    if (
      this.playerMovement[0].time !== this.endFrame &&
      this.playerMovement[1].time - this.startFrame <= elapsedSinceEnd
    ) {
      this.playerMovement.push(this.playerMovement.shift()!);
    }

    const currentMovement = this.playerMovement[0];
    const isClimbing = this.isClimbingAction(currentMovement.action);
    const ladder = this.passThroughPart ?? this.lastPassThroughPart;

    if (isClimbing) {
      // 1. Disable gravity during climbing
      this.player.setGravityY(0);

      // 2. Ladder entry snapping: when transitioning into climbing
      if (!wasClimbing && ladder?.props) {
        const snapTarget =
          currentMovement.direction === StickManDirection.Forward
            ? ladder.props.startUp
            : ladder.props.startDown;
        this.player.setX(snapTarget.x);
        this.player.setY(snapTarget.y);
      }

      // 3. Ladder exit snapping: check threshold during climb
      if (isClimbTargetOverlap) {
        this.isClimbingDone(currentMovement.direction);
      }
    } else {
      // 4. Restore normal gravity when not climbing
      this.player.setGravityY(this.scene.mapController.scale * this.playerGravity);

      // 5. Ladder exit snapping: snap to target when transitioning out of climbing
      if (wasClimbing && ladder?.props) {
        const exitTarget =
          previousMovement.direction === StickManDirection.Forward
            ? ladder.props.targetUp
            : ladder.props.targetDown;
        this.player.setX(exitTarget.x);
        this.player.setY(exitTarget.y);
      }
    }

    this.player.movement(currentMovement);
  }

  // ============================================================================
  // Ladder & Pass-Through Mechanics
  // ============================================================================

  /**
   * Returns the movement currently in effect.
   * For the primary player, this is the last recorded movement.
   * For a secondary player, this is the head of the circular replay queue.
   */
  private getCurrentMovement(): PlayerMovement {
    return this.isMain
      ? this.playerMovement[this.playerMovement.length - 1]
      : this.playerMovement[0];
  }

  /**
   * Checks whether a given action is a climbing action (ClimbL, ClimbC, ClimbR).
   *
   * @param action - Action to test.
   */
  private isClimbingAction(action: StickManAction): boolean {
    return (
      action === StickManAction.ClimbL ||
      action === StickManAction.ClimbC ||
      action === StickManAction.ClimbR
    );
  }

  /**
   * Checks whether the player is currently in a climbing movement.
   */
  private isCurrentlyClimbing(): boolean {
    const current = this.getCurrentMovement();
    return current !== undefined && this.isClimbingAction(current.action);
  }

  /**
   * Configures physics colliders and pass-through triggers on the map.
   */
  private setupPhysics(): void {
    this.scene.mapController.addCollider(this.player);
    this.player.setGravityY(this.scene.mapController.scale * this.playerGravity);

    this.scene.mapController.checkPassThroughOverlap(
      this.player,
      (_object1, climbTarget) => this.handlePassThroughOverlap(climbTarget as PhysicsPart),
      this,
    );
  }

  /**
   * Handles collision / overlap with pass-through elements (e.g. ladders).
   * If the player is currently climbing and transitions into an adjacent ladder tile,
   * updates the pass-through reference and snaps player coordinates.
   *
   * @param climbTarget - Overlapped physics part representing a ladder or climbable ledge.
   */
  private handlePassThroughOverlap(climbTarget: PhysicsPart): void {
    this.lastPassThroughPart = climbTarget;
    const isClimbing = this.isCurrentlyClimbing();

    if (isClimbing && climbTarget !== this.passThroughPart) {
      const currentDirection = this.getCurrentMovement().direction;

      const isTargetHigher = climbTarget.cellY < this.passThroughPart!.cellY;
      const top = isTargetHigher ? climbTarget : this.passThroughPart!;
      const bottom = isTargetHigher ? this.passThroughPart! : climbTarget;

      if (currentDirection === StickManDirection.Forward) {
        if (top !== this.passThroughPart) {
          this.passThroughPart = top;
          this.lastPassThroughPart = top;
          if (top.props?.startUp) {
            this.player.setX(top.props.startUp.x);
            this.player.setY(top.props.startUp.y);
          }
        }
      } else if (currentDirection === StickManDirection.Reverse) {
        if (bottom !== this.passThroughPart) {
          this.passThroughPart = bottom;
          this.lastPassThroughPart = bottom;
          if (bottom.props?.startDown) {
            this.player.setX(bottom.props.startDown.x);
            this.player.setY(bottom.props.startDown.y);
          }
        }
      }
    } else if (!isClimbing) {
      this.passThroughPart = climbTarget;
    }
  }

  /**
   * Verifies whether the player is still overlapping a passThroughPart.
   * Clears the current reference if overlap is lost, or queries passThroughGroup if unset.
   *
   * @returns True if currently overlapping a pass-through element, false otherwise.
   */
  private findOverlapCallback(): boolean {
    if (this.passThroughPart !== undefined) {
      const overlap = this.scene.physics.overlap(this.player, this.passThroughPart);
      if (!overlap) {
        this.passThroughPart = undefined;
      } else {
        return true;
      }
    }

    const passThroughGroup = this.scene.mapController.getPassThroughGroup();
    if (passThroughGroup) {
      let found: PhysicsPart | undefined;
      this.scene.physics.overlap(this.player, passThroughGroup, (_player, target) => {
        found = target as PhysicsPart;
      });
      if (found) {
        this.passThroughPart = found;
        this.lastPassThroughPart = found;
        return true;
      }
    }

    return false;
  }

  /**
   * Resolves the climb animation action according to the ladder's configuration type.
   *
   * @returns Appropriate StickManAction for climbing (ClimbL, ClimbR, or ClimbC).
   */
  private getClimbAction(): StickManAction {
    const ladder = this.passThroughPart ?? this.lastPassThroughPart;
    const type = ladder?.props?.type;
    switch (type) {
      case PassThroughPartType.ClimbL:
        return StickManAction.ClimbL;
      case PassThroughPartType.ClimbR:
        return StickManAction.ClimbR;
      default:
        return StickManAction.ClimbC;
    }
  }

  /**
   * Determines if the player is within tolerance distance of the ladder entry point.
   * If starting to climb, snaps player position to the ladder's start position.
   *
   * @param climbDirection - Target climb direction.
   * @returns True if within ladder entry bounds or already climbing.
   */
  private isWithinBounds(climbDirection: StickManDirection): boolean {
    const ladder = this.passThroughPart ?? this.lastPassThroughPart;
    const props = ladder?.props;
    if (!props) {
      return false;
    }

    const snapDistance = this.scene.mapController.scale / 2;
    const playerPoint = this.player.getWorldPoint();

    const isNearStartUp =
      climbDirection === StickManDirection.Forward &&
      playerPoint.distance(props.startUp) <= snapDistance;

    const isNearStartDown =
      climbDirection === StickManDirection.Reverse &&
      playerPoint.distance(props.startDown) <= snapDistance;

    const bounds = isNearStartUp || isNearStartDown;

    if (!this.isCurrentlyClimbing() && bounds) {
      const snapTarget =
        climbDirection === StickManDirection.Forward ? props.startUp : props.startDown;
      this.player.setX(snapTarget.x);
      this.player.setY(snapTarget.y);
    }

    return this.isCurrentlyClimbing() || bounds;
  }

  /**
   * Checks if the player has reached the climbing end point (endUp / endDown).
   * On reaching endUp, snaps the player to targetUp (the cell reached after climbing up).
   * On reaching endDown, snaps the player to targetDown (the cell reached after climbing down).
   *
   * @param climbDirection - Direction the player is climbing.
   * @returns True if climbing completed this step.
   */
  private isClimbingDone(climbDirection: StickManDirection): boolean {
    if (!this.isCurrentlyClimbing()) {
      return false;
    }

    const ladder = this.passThroughPart ?? this.lastPassThroughPart;
    const props = ladder?.props;
    if (!props) {
      return false;
    }

    const snapDistance = this.scene.mapController.scale / 2;
    const playerPoint = this.player.getWorldPoint();

    if (
      climbDirection === StickManDirection.Forward &&
      playerPoint.distance(props.endUp) < snapDistance
    ) {
      this.player.setX(props.targetUp.x);
      this.player.setY(props.targetUp.y);
      return true;
    }

    if (
      climbDirection === StickManDirection.Reverse &&
      playerPoint.distance(props.endDown) < snapDistance
    ) {
      this.player.setX(props.targetDown.x);
      this.player.setY(props.targetDown.y);
      return true;
    }

    return false;
  }
}
