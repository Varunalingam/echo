/**
 * @file Player controller orchestrating active players and secondary echo clones.
 *
 * Manages the player lifecycle, listens for action triggers (e.g. echo spawning on key `E`),
 * caps maximum concurrent clones, and dispatches per-frame updates across all players.
 */

import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { Player } from "./player.ts";

/**
 * Controller managing the active user player and previous echo clones.
 */
export class PlayerController {
  /** Array of active and secondary Player entities. */
  private readonly players: Player[] = [];

  /** Initial spawn X coordinate in grid units. */
  private readonly startX: number;

  /** Initial spawn Y coordinate in grid units. */
  private readonly startY: number;

  /** Base movement speed multiplier. */
  private readonly playerSpeed: number;

  /** Reference to the hosting scene. */
  private readonly scene: BaseScene;

  /** Maximum number of concurrent players (main + echoes) allowed before purging oldest. */
  private readonly maxPlayers: number;

  /** Gravity multiplier applied to player physics bodies. */
  private readonly playerGravity: number;

  /**
   * Initializes the PlayerController.
   *
   * @param scene - The hosting BaseScene instance.
   * @param startX - Spawn grid X coordinate.
   * @param startY - Spawn grid Y coordinate.
   * @param playerSpeed - Base speed factor.
   * @param playerGravity - Base gravity multiplier.
   * @param maxPlayers - Maximum concurrent clones permitted.
   */
  constructor(
    scene: BaseScene,
    startX: number,
    startY: number,
    playerSpeed: number,
    playerGravity: number,
    maxPlayers: number,
  ) {
    this.startX = startX;
    this.startY = startY;
    this.playerSpeed = playerSpeed;
    this.scene = scene;
    this.maxPlayers = maxPlayers;
    this.playerGravity = playerGravity;
  }

  /**
   * Initializes the primary player at time 0.
   */
  create() {
    this.createPlayer(0);
  }

  /**
   * Updates all active and echo players each frame, and checks for clone spawn actions.
   *
   * @param time - Current time in milliseconds.
   * @param _delta - Elapsed frame delta in milliseconds.
   */
  update(time: number, _delta: number): void {
    this.players.forEach((player) => {
      player.update(time);
    });

    if (this.scene.inputController.inputAction.ACTION) {
      this.createPlayer(time);
    }
  }

  /**
   * Transitions the current main player into a secondary clone, purges the oldest
   * clone if `maxPlayers` is reached, and spawns a new primary player.
   *
   * @param time - Current timestamp in milliseconds.
   */
  private createPlayer(time: number) {
    if (this.players.length !== 0) {
      this.players[this.players.length - 1].makePlayerSecondary(time);
    }
    if (this.players.length === this.maxPlayers) {
      this.players.shift()!.destroy();
    }

    const player = new Player(
      time,
      this.scene,
      this.startX,
      this.startY,
      this.playerSpeed,
      this.playerGravity,
    );
    this.players.push(player);
    return;
  }
}
