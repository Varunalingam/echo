import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { Player } from "./player.ts";

export class PlayerController {
  private readonly players: Player[] = [];
  private readonly startX: number;
  private readonly startY: number;
  private readonly playerSpeed: number;
  private readonly scene: BaseScene;
  private readonly maxPlayers: number;
  private readonly playerGravity: number;

  constructor(
    scene: BaseScene,
    startX: number,
    startY: number,
    playerSpeed: number,
    playerGravity: number,
    maxPlayers: number,
  ) {
    this.startX = startX;
    this.startY = startY;
    this.playerSpeed = playerSpeed;
    this.scene = scene;
    this.maxPlayers = maxPlayers;
    this.playerGravity = playerGravity;
  }

  create() {
    this.createPlayer(0);
  }

  update(time: number, _delta: number): void {
    this.players.forEach((player) => {
      player.update(time);
    });

    if (this.scene.inputController.inputAction.ACTION) {
      this.createPlayer(time);
    }
  }

  private createPlayer(time: number) {
    if (this.players.length !== 0) {
      this.players[this.players.length - 1].makePlayerSecondary(time);
    }
    if (this.players.length === this.maxPlayers) {
      this.players.shift()!.destroy();
    }

    const player = new Player(
      time,
      this.scene,
      this.startX,
      this.startY,
      this.playerSpeed,
      this.playerGravity,
    );
    this.players.push(player);
    return;
  }
}
