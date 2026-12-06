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
  OuterFrame: "OuterFrame",
  ConcreteFloor: "ConcreteFloor",
  ConcreteFloorRightClimbTarget: "ConcreteFloorRightClimbTarget",
  ConcreteFloorLeftClimbTarget: "ConcreteFloorLeftClimbTarget",
  ConcreteFloorBothClimbTarget: "ConcreteFloorBothClimbTarget",
  Ladder: "Ladder",
  LadderRightClimbTarget: "LadderRightClimbTarget",
  LadderLeftClimbTarget: "LadderLeftClimbTarget",
  LadderBothClimbTarget: "LadderBothClimbTarget",
};

export type MapType = (typeof MapType)[keyof typeof MapType];

/**
 * Base grid placement configuration for a map cell.
 */
export type MapConfig = {
  /** 2D grid coordinate (1-indexed based on map boundaries). */
  gridPosition: {
    x: number;
    y: number;
  };
  /** Category of the map cell. */
  mapType: MapType;
};

/**
 * Registry mapping map types to their respective {@link TextureConfig}.
 */
export type MapTextureConfig = {
  [K in MapType]: TextureConfig;
};

/**
 * Registry mapping map types to their respective {@link PhysicsConfig}.
 */
export type MapPhysicsConfig = {
  [K in MapType]: PhysicsConfig;
};
