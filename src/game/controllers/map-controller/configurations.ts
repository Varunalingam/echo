/**
 * @file Map texture and physics configuration registries.
 *
 * Defines spritesheet frames and collision geometries (full static colliders,
 * pass-through zones, and entry/exit snap vectors) for each map cell identifier.
 */

import { type MapPhysicsConfig, type MapTextureConfig, MapType } from "./types.ts";
import { Sprite } from "../../utils/sprite/types.ts";

import { PassThroughPartType, PhysicsType } from "../../game-objects/physics-part/types.ts";

/**
 * Registry defining sprite textures, animations, and frames for map cells.
 */
export const mapTextureConfiguration: MapTextureConfig = {
  [MapType.OuterFrame]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 7,
    },
  },
  [MapType.ConcreteFloor]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 0,
    },
  },
  [MapType.ConcreteFloorRightClimbTarget]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 0,
    },
  },
  [MapType.ConcreteFloorLeftClimbTarget]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 0,
    },
  },
  [MapType.ConcreteFloorBothClimbTarget]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 0,
    },
  },
  [MapType.Ladder]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 5,
    },
  },
  [MapType.LadderRightClimbTarget]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 5,
    },
  },
  [MapType.LadderLeftClimbTarget]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 5,
    },
  },
  [MapType.LadderBothClimbTarget]: {
    isAnimated: false,
    static: {
      spriteKey: Sprite.Map,
      frame: 5,
    },
  },
};

/**
 * Registry defining physics bodies, static bounding colliders, and pass-through climb triggers.
 */
export const mapPhysicsConfiguration: MapPhysicsConfig = {
  [MapType.OuterFrame]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [],
  },
  [MapType.ConcreteFloor]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [],
  },
  [MapType.ConcreteFloorRightClimbTarget]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [
      {
        startX: -0.05,
        startY: -0.05,
        endX: 0.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbR,
          targetUp: {
            x: -0.45,
            y: -1,
          },
          startUp: {
            x: -0.6,
            y: -0.05,
          },
          targetDown: {
            x: -0.75,
            y: 0,
          },
          startDown: {
            x: -0.6,
            y: -0.6,
          },
          endUp: {
            x: -0.5,
            y: -0.75,
          },
          endDown: {
            x: -1,
            y: 0,
          },
        },
      },
    ],
  },
  [MapType.ConcreteFloorLeftClimbTarget]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [
      {
        startX: 0.95,
        startY: -0.05,
        endX: 1.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbL,
          targetUp: {
            x: 0.45,
            y: -1,
          },
          startUp: {
            x: 0.6,
            y: -0.05,
          },
          targetDown: {
            x: 0.75,
            y: 0,
          },
          startDown: {
            x: 0.6,
            y: -0.6,
          },
          endUp: {
            x: 0.5,
            y: -0.75,
          },
          endDown: {
            x: 1,
            y: 0,
          },
        },
      },
    ],
  },
  [MapType.ConcreteFloorBothClimbTarget]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [
      {
        startX: -0.05,
        startY: -0.05,
        endX: 0.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbR,
          targetUp: {
            x: -0.45,
            y: -1,
          },
          startUp: {
            x: -0.6,
            y: -0.05,
          },
          targetDown: {
            x: -0.75,
            y: 0,
          },
          startDown: {
            x: -0.6,
            y: -0.6,
          },
          endUp: {
            x: -0.5,
            y: -0.75,
          },
          endDown: {
            x: -1,
            y: 0,
          },
        },
      },
      {
        startX: 0.95,
        startY: -0.05,
        endX: 1.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbL,
          targetUp: {
            x: 0.45,
            y: -1,
          },
          startUp: {
            x: 0.6,
            y: -0.05,
          },
          targetDown: {
            x: 0.75,
            y: 0,
          },
          startDown: {
            x: 0.6,
            y: -0.6,
          },
          endUp: {
            x: 0.5,
            y: -0.75,
          },
          endDown: {
            x: 1,
            y: 0,
          },
        },
      },
    ],
  },
  [MapType.Ladder]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [
      {
        startX: 0.25,
        startY: -0.05,
        endX: 0.75,
        endY: 1.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbC,
          targetUp: {
            x: 0,
            y: -1,
          },
          targetDown: {
            x: 0,
            y: 1,
          },
          startUp: {
            x: 0,
            y: 0.95,
          },
          startDown: {
            x: 0,
            y: -0.95,
          },
          endUp: {
            x: 0,
            y: -1,
          },
          endDown: {
            x: 0,
            y: 1,
          },
        },
      },
    ],
  },
  [MapType.LadderRightClimbTarget]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [
      {
        startX: 0.25,
        startY: -0.05,
        endX: 0.75,
        endY: 1.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbC,
          targetUp: {
            x: 0,
            y: -1,
          },
          targetDown: {
            x: 0,
            y: 1,
          },
          startUp: {
            x: 0,
            y: 0.95,
          },
          startDown: {
            x: 0,
            y: -0.95,
          },
          endUp: {
            x: 0,
            y: -1,
          },
          endDown: {
            x: 0,
            y: 1,
          },
        },
      },
      {
        startX: -0.05,
        startY: -0.05,
        endX: 0.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbR,
          targetUp: {
            x: -0.45,
            y: -1,
          },
          startUp: {
            x: -0.6,
            y: -0.05,
          },
          targetDown: {
            x: -0.75,
            y: 0,
          },
          startDown: {
            x: -0.6,
            y: -0.6,
          },
          endUp: {
            x: -0.5,
            y: -0.75,
          },
          endDown: {
            x: -1,
            y: 0,
          },
        },
      },
    ],
  },
  [MapType.LadderLeftClimbTarget]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [
      {
        startX: 0.25,
        startY: -0.05,
        endX: 0.75,
        endY: 1.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbC,
          targetUp: {
            x: 0,
            y: -1,
          },
          targetDown: {
            x: 0,
            y: 1,
          },
          startUp: {
            x: 0,
            y: 0.95,
          },
          startDown: {
            x: 0,
            y: -0.95,
          },
          endUp: {
            x: 0,
            y: -1,
          },
          endDown: {
            x: 0,
            y: 1,
          },
        },
      },
      {
        startX: 0.95,
        startY: -0.05,
        endX: 1.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbL,
          targetUp: {
            x: 0.45,
            y: -1,
          },
          startUp: {
            x: 0.6,
            y: -0.05,
          },
          targetDown: {
            x: 0.75,
            y: 0,
          },
          startDown: {
            x: 0.6,
            y: -0.6,
          },
          endUp: {
            x: 0.5,
            y: -0.75,
          },
          endDown: {
            x: 1,
            y: 0,
          },
        },
      },
    ],
  },
  [MapType.LadderBothClimbTarget]: {
    isWholeStatic: true,
    staticPart: [],
    passThroughPart: [
      {
        startX: 0.25,
        startY: -0.05,
        endX: 0.75,
        endY: 1.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbC,
          targetUp: {
            x: 0,
            y: -1,
          },
          targetDown: {
            x: 0,
            y: 1,
          },
          startUp: {
            x: 0,
            y: 0.95,
          },
          startDown: {
            x: 0,
            y: -0.95,
          },
          endUp: {
            x: 0,
            y: -1,
          },
          endDown: {
            x: 0,
            y: 1,
          },
        },
      },
      {
        startX: -0.05,
        startY: -0.05,
        endX: 0.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbR,
          targetUp: {
            x: -0.45,
            y: -1,
          },
          startUp: {
            x: -0.6,
            y: -0.05,
          },
          targetDown: {
            x: -0.75,
            y: 0,
          },
          startDown: {
            x: -0.6,
            y: -0.6,
          },
          endUp: {
            x: -0.5,
            y: -0.75,
          },
          endDown: {
            x: -1,
            y: 0,
          },
        },
      },
      {
        startX: 0.95,
        startY: -0.05,
        endX: 1.05,
        endY: 0.05,
        type: PhysicsType.PassThrough,
        config: {
          type: PassThroughPartType.ClimbL,
          targetUp: {
            x: 0.45,
            y: -1,
          },
          startUp: {
            x: 0.6,
            y: -0.05,
          },
          targetDown: {
            x: 0.75,
            y: 0,
          },
          startDown: {
            x: 0.6,
            y: -0.6,
          },
          endUp: {
            x: 0.5,
            y: -0.75,
          },
          endDown: {
            x: 1,
            y: 0,
          },
        },
      },
    ],
  },
};
