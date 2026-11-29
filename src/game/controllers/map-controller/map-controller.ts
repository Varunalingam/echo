import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { FloorMapType, type MapConfig, MapType } from "./types.ts";
import { mapPhysicsConfiguration, mapTextureConfiguration } from "./configurations.ts";
import Phaser from "phaser";
import { MapCell } from "../../game-objects/map-cell/map-cell.ts";

export class MapController {
  private readonly scene: BaseScene;
  private readonly config: MapConfig[];
  readonly scale: number;
  private staticGroup?: Phaser.Physics.Arcade.StaticGroup;
  private passThroughGroup?: Phaser.Physics.Arcade.StaticGroup;
  constructor(scene: BaseScene, config: MapConfig[], scale: number, gridX: number, gridY: number) {
    this.scene = scene;
    this.config = config;
    this.scale = scale;
    for (let i = 0; i <= gridX; i++) {
      this.config.push({
        gridPosition: {
          x: i,
          y: 0,
        },
        mapType: MapType.Floor,
        properties: {
          identifier: FloorMapType.Frame,
        },
      });
      this.config.push({
        gridPosition: {
          x: i,
          y: gridY,
        },
        mapType: MapType.Floor,
        properties: {
          identifier: FloorMapType.Frame,
        },
      });
    }
    for (let i = 1; i < gridY; i++) {
      this.config.push({
        gridPosition: {
          x: 0,
          y: i,
        },
        mapType: MapType.Floor,
        properties: {
          identifier: FloorMapType.Frame,
        },
      });
      this.config.push({
        gridPosition: {
          x: gridX,
          y: i,
        },
        mapType: MapType.Floor,
        properties: {
          identifier: FloorMapType.Frame,
        },
      });
    }
  }
  create() {
    this.staticGroup = this.scene.physics.add.staticGroup();
    this.passThroughGroup = this.scene.physics.add.staticGroup();

    this.config.forEach(
      ({ properties: { identifier }, gridPosition: { x, y }, mapType }: MapConfig) => {
        const textureConfig = mapTextureConfiguration[mapType][identifier];
        const physicsConfig = mapPhysicsConfiguration[mapType][identifier];
        new MapCell(this.scene, x, y, physicsConfig, textureConfig);
      },
    );
  }

  addCollider(gameObject: Phaser.GameObjects.GameObject) {
    this.scene.physics.add.collider(gameObject, this.staticGroup!);
  }

  getStaticGroup() {
    return this.staticGroup!;
  }

  getPassThroughGroup() {
    return this.passThroughGroup!;
  }

  checkPassThroughOverlap(
    gameObject: Phaser.GameObjects.GameObject,
    callBackFn: Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
    callbackContext: any,
  ) {
    this.scene.physics.add.overlap(
      this.passThroughGroup!,
      gameObject,
      callBackFn,
      undefined,
      callbackContext,
    );
  }
}
