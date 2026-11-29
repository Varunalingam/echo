/**
 * Unique identifiers for game sprites.
 */
export const Sprite = {
  StickMan: "StickMan",
  Map: "Map",
} as const;

export type Sprite = (typeof Sprite)[keyof typeof Sprite];

/**
 * Supported asset representation formats.
 */
export const SpriteType = {
  Sprite: "Sprite",
  SpriteSheet: "SpriteSheet",
};
export type SpriteType = (typeof SpriteType)[keyof typeof SpriteType];

/**
 * Asset metadata and dimensions for loading a sprite or spritesheet.
 */
export type SpriteProps = {
  /** The asset format type (Sprite or SpriteSheet). */
  type: SpriteType;
  /** Relative asset URL path. */
  url: string;
  /** Frame width in pixels for spritesheets. */
  frameWidth?: number;
  /** Frame height in pixels for spritesheets. */
  frameHeight?: number;
};

/**
 * Definition of a contiguous frame slice within a spritesheet.
 */
export type SpriteAnimationFrames = {
  /** The key of the sprite texture source. */
  spriteKey: Sprite;
  /** The zero-indexed starting frame index. */
  start: number;
  /** The zero-indexed ending frame index. */
  end: number;
  /** Whether the generated frame indices should be reversed. */
  reverse?: boolean;
};

/**
 * Complete specification for defining a named Phaser animation sequence.
 */
export type SpriteAnimation = {
  /** Unique key identifying the animation. */
  key: string;
  /** List of frame segments comprising the animation. */
  animationsFrames: SpriteAnimationFrames[];
  /** Playback speed in frames per second. */
  frameRate: number;
  /** Number of times the animation should repeat (-1 for infinite loop). */
  repeat: number;
  /** Delay in milliseconds before repeating playback. */
  repeatDelay?: number;
};

export type SpriteStatic = {
  spriteKey: Sprite;
  frame: number;
};

export type TextureConfig = {
  isAnimated: boolean;
} & (
  | {
      isAnimated: true;
      animation: SpriteAnimation;
    }
  | {
      isAnimated: false;
      static: SpriteStatic;
    }
);
