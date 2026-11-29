import type { StickManMovement } from "../../game-objects/stick-man/types.ts";

export type PlayerMovement = StickManMovement & { time: number };
