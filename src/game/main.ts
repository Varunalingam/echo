/**
 * @file Game bootstrap and Phaser configuration.
 *
 * Configures the WebGL renderer, responsive viewport scaling, Arcade Physics engine,
 * initial scenes, and exports the primary `echo()` game factory function.
 */

import { Game, Scale, WEBGL } from "phaser";
import { TestScene } from "./scenes/test-scene/test-scene.ts";

type GameConfig = Phaser.Types.Core.GameConfig;

/**
 * Phaser game configuration object.
 *
 * Configures WebGL rendering targeting `#game-container`, responsive resizing with
 * center alignment, Arcade physics at 60 FPS with full 4-directional collision checks,
 * and keyboard input bindings.
 *
 * @see {@link https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig}
 */
const config: GameConfig = {
  type: WEBGL,
  width: 1024,
  height: 768,
  parent: "game-container",
  backgroundColor: "#FFFFFF",
  scale: {
    mode: Scale.RESIZE,
    autoCenter: Scale.CENTER_BOTH,
  },
  scene: [TestScene],
  physics: {
    default: "arcade",
    arcade: {
      debug: true,
      fps: 60,
      checkCollision: {
        up: true,
        down: true,
        left: true,
        right: true,
      },
    },
  },
  input: {
    keyboard: true,
  },
};

/**
 * Factory function initializing and launching the Echo Phaser Game instance.
 *
 * @returns A newly instantiated {@link Phaser.Game} instance configured with {@link config}.
 */
export const echo: () => Game = () => new Game(config);
