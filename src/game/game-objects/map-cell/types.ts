import type { PassThroughPartConfig, PhysicsPartConfig } from "../physics-part/types.ts";

export type PhysicsConfig = {
  isWholeStatic: boolean;
  staticPart: PhysicsPartConfig[];
  passThroughPart: PassThroughPartConfig[];
};
