import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import type { InputController } from "../input-controller/input-controller.ts";
import { Player } from "./player.ts";
import Phaser from "phaser";

export class PlayerController {
  private readonly inputController: InputController;
  private readonly players: Player[] = [];
  private startX: number;
  private startY: number;
  private scale: number;
  private playerSpeed: number;
  private scene: BaseScene;
  private maxPlayers: number;
  private readonly climbTargets: Phaser.GameObjects.GameObject[] = [];

  constructor(
    inputController: InputController,
    scene: BaseScene,
    startX: number,
    startY: number,
    scale: number,
    playerSpeed: number,
    maxPlayers: number,
  ) {
    this.inputController = inputController;
    this.startX = startX;
    this.startY = startY;
    this.scale = scale;
    this.playerSpeed = playerSpeed;
    this.scene = scene;
    this.maxPlayers = maxPlayers;
  }

  create(climbTargets: Phaser.GameObjects.GameObject[]) {
    this.climbTargets.push(...climbTargets);
    this.createPlayer(0);
  }

  update(time: number, _delta: number): void {
    this.players.forEach((player) => {
      player.update(time, this.inputController.inputAction);
    });

    if (this.inputController.inputAction.ACTION) {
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
      this.scale,
      this.playerSpeed,
      this.climbTargets,
    );
    this.players.push(player);
    return;
  }
}
