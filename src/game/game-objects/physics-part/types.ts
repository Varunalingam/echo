export const PhysicsType = {
  Static: "Static",
  PassThrough: "PassThrough",
} as const;

export type PhysicsType = (typeof PhysicsType)[keyof typeof PhysicsType];

type PhysicsPart = {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
};

export type PhysicsPartConfig = {
  type: PhysicsType;
} & PhysicsPart;

export const PassThroughPartType = {
  ClimbL: "ClimbL",
  ClimbR: "ClimbR",
  ClimbC: "ClimbC",
} as const;

export type PassThroughPartType = (typeof PassThroughPartType)[keyof typeof PassThroughPartType];

export type PassThroughPartConfig = PhysicsPart & {
  type: typeof PhysicsType.PassThrough;
  config: {
    targetUp: {
      x: number;
      y: number;
    };
    startUp: {
      x: number;
      y: number;
    };
    targetDown: {
      x: number;
      y: number;
    };
    startDown: {
      x: number;
      y: number;
    };
    endUp: {
      x: number;
      y: number;
    };
    endDown: {
      x: number;
      y: number;
    };
    type: PassThroughPartType;
  };
};
export type PassThroughPartProps = {
  targetUp: Phaser.Math.Vector2;
  startUp: Phaser.Math.Vector2;
  targetDown: Phaser.Math.Vector2;
  startDown: Phaser.Math.Vector2;
  endUp: Phaser.Math.Vector2;
  endDown: Phaser.Math.Vector2;
  type: PassThroughPartType;
};
