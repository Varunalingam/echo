/**
 * @file Type definitions and constants for the map and level grid subsystem.
 *
 * Defines categories of map tiles (Floor, Platform, FloorTrap, ClimbTarget), specific cell identifiers,
 * grid configuration structures, and texture/physics mapping registries.
 */

import type { TextureConfig } from "../../utils/sprite/types.ts";
import type { PhysicsConfig } from "../../game-objects/map-cell/types.ts";

/**
 * Top-level categories of map cells.
 */
export const MapType = {
  Floor: "Floor",
  Platform: "Platform",
  FloorTrap: "FloorTrap",
  ClimbTarget: "ClimbTarget",
};

export type MapType = (typeof MapType)[keyof typeof MapType];

/**
 * Identifiers for standard floor/wall obstacle cells.
 */
export const FloorMapType = {
  Concrete: "Concrete",
  Frame: "Frame",
};
export type FloorMapType = (typeof FloorMapType)[keyof typeof FloorMapType];

/**
 * Identifiers for hazard/trap cells.
 */
export const FloorTrapMapType = {
  Spikes: "Spikes",
  Lava: "Lava",
};
export type FloorTrapMapType = (typeof FloorTrapMapType)[keyof typeof FloorTrapMapType];

/**
 * Identifiers for interactive climbable targets (ladders and platform edge transitions).
 */
export const ClimbTargetMapType = {
  Ladder: "Ladder",
  FloorL: "FloorL",
  FloorR: "FloorR",
};
export type ClimbTargetMapType = (typeof ClimbTargetMapType)[keyof typeof ClimbTargetMapType];

/**
 * Base grid placement configuration for a map cell.
 */
type BaseMapConfig = {
  /** 2D grid coordinate (1-indexed based on map boundaries). */
  gridPosition: {
    x: number;
    y: number;
  };
  /** Category of the map cell. */
  mapType: MapType;
  /** Property bag holding the cell type identifier. */
  properties: {
    identifier: string;
  };
};

/**
 * Configuration for a {@link MapType.Floor} cell.
 */
type FloorMapConfig = {
  mapType: typeof MapType.Floor;
  properties: {
    identifier: FloorMapType;
  };
};

/**
 * Configuration for a {@link MapType.FloorTrap} cell.
 */
type FloorTrapMapConfig = {
  mapType: typeof MapType.FloorTrap;
  properties: {
    identifier: FloorTrapMapType;
  };
};

/**
 * Configuration for a {@link MapType.ClimbTarget} cell.
 */
type ClimbTargetMapConfig = {
  mapType: typeof MapType.ClimbTarget;
  properties: {
    identifier: ClimbTargetMapType;
  };
};

/**
 * Discriminated union of cell placement descriptors defining grid position, category, and subtype.
 */
export type MapConfig = BaseMapConfig &
  (FloorMapConfig | FloorTrapMapConfig | ClimbTargetMapConfig);

/**
 * Type-level registry matching each {@link MapType} to its specific subtype identifier enum.
 */
type SubMapTypeRegistry = {
  [MapType.Floor]: FloorMapType;
  [MapType.FloorTrap]: FloorTrapMapType;
  [MapType.ClimbTarget]: ClimbTargetMapType;
};

/**
 * Registry mapping map types and their subtypes to their respective {@link TextureConfig}.
 */
export type MapTextureConfig = {
  [K in MapType]: Record<SubMapTypeRegistry[K], TextureConfig>;
};

/**
 * Registry mapping map types and their subtypes to their respective {@link PhysicsConfig}.
 */
export type MapPhysicsConfig = {
  [K in MapType]: Record<SubMapTypeRegistry[K], PhysicsConfig>;
};
