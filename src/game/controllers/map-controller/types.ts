import type { TextureConfig } from "../../utils/sprite/types.ts";

import type { PhysicsConfig } from "../../game-objects/map-cell/types.ts";

export const MapType = {
  Floor: "Floor",
  Platform: "Platform",
  FloorTrap: "FloorTrap",
  ClimbTarget: "ClimbTarget",
};

export type MapType = (typeof MapType)[keyof typeof MapType];

export const FloorMapType = {
  Concrete: "Concrete",
  Frame: "Frame",
};
export type FloorMapType = (typeof FloorMapType)[keyof typeof FloorMapType];

export const FloorTrapMapType = {
  Spikes: "Spikes",
  Lava: "Lava",
};
export type FloorTrapMapType = (typeof FloorTrapMapType)[keyof typeof FloorTrapMapType];

export const ClimbTargetMapType = {
  Ladder: "Ladder",
  FloorL: "FloorL",
  FloorR: "FloorR",
};
export type ClimbTargetMapType = (typeof ClimbTargetMapType)[keyof typeof ClimbTargetMapType];

type BaseMapConfig = {
  gridPosition: {
    x: number;
    y: number;
  };
  mapType: MapType;
  properties: {
    identifier: string;
  };
};

type FloorMapConfig = {
  mapType: typeof MapType.Floor;
  properties: {
    identifier: FloorMapType;
  };
};

type FloorTrapMapConfig = {
  mapType: typeof MapType.FloorTrap;
  properties: {
    identifier: FloorTrapMapType;
  };
};

type ClimbTargetMapConfig = {
  mapType: typeof MapType.ClimbTarget;
  properties: {
    identifier: ClimbTargetMapType;
  };
};

export type MapConfig = BaseMapConfig &
  (FloorMapConfig | FloorTrapMapConfig | ClimbTargetMapConfig);

type SubMapTypeRegistry = {
  [MapType.Floor]: FloorMapType;
  [MapType.FloorTrap]: FloorTrapMapType;
  [MapType.ClimbTarget]: ClimbTargetMapType;
};

export type MapTextureConfig = {
  [K in MapType]: Record<SubMapTypeRegistry[K], TextureConfig>;
};

export type MapPhysicsConfig = {
  [K in MapType]: Record<SubMapTypeRegistry[K], PhysicsConfig>;
};
