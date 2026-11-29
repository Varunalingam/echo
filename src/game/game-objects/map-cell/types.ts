/**
 * @file Type definitions for MapCell physics configuration.
 *
 * Defines composite physics configurations for cells that combine full static colliders,
 * sub-cell static rectangles, and climbable pass-through regions.
 */

import type { PassThroughPartConfig, PhysicsPartConfig } from "../physics-part/types.ts";

/**
 * Composite physics descriptor for an individual {@link MapCell}.
 */
export type PhysicsConfig = {
  /** When true, the entire grid cell is added to the solid static collision group. */
  isWholeStatic: boolean;
  /** Sub-cell static collision parts. */
  staticPart: PhysicsPartConfig[];
  /** Sub-cell interactive pass-through trigger parts (e.g. ladders). */
  passThroughPart: PassThroughPartConfig[];
};
