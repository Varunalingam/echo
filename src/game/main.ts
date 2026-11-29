import { Game, Scale, WEBGL } from "phaser";
import { TestScene } from "./scenes/test-scene/test-scene.ts";

type GameConfig = Phaser.Types.Core.GameConfig;

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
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

export const echo: () => Game = () => new Game(config);
