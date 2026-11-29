/**
 * @file Type definitions for the player and echo replay systems.
 *
 * Defines movement trajectory record structures pairing actions and directions
 * with millisecond timestamps for temporal loop playback.
 */

import type { StickManMovement } from "../../game-objects/stick-man/types.ts";

/**
 * Timestamped movement record used to capture and replay player locomotion trajectories.
 */
export type PlayerMovement = StickManMovement & {
  /** Timestamp in milliseconds when this movement state began. */
  time: number;
};
