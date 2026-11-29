/**
 * @file Map controller orchestrating tile grid generation, physics colliders, and pass-through triggers.
 *
 * Automatically builds boundary walls/frames, instantiates {@link MapCell} objects for configured tiles,
 * and maintains static and pass-through Arcade physics groups.
 */

import type { BaseScene } from "../../scenes/base-scene/base-scene.ts";
import { FloorMapType, type MapConfig, MapType } from "./types.ts";
import { mapPhysicsConfiguration, mapTextureConfiguration } from "./configurations.ts";
import Phaser from "phaser";
import { MapCell } from "../../game-objects/map-cell/map-cell.ts";

/**
 * Controller responsible for level geometry, outer boundaries, and collision groups.
 */
export class MapController {
  /** Hosting BaseScene instance. */
  private readonly scene: BaseScene;

  /** Array of cell configurations defining the level layout. */
  private readonly config: MapConfig[];

  /** Pixel scaling factor for each grid cell width and height. */
  readonly scale: number;

  /** Arcade static physics group holding solid collision obstacles. */
  private staticGroup?: Phaser.Physics.Arcade.StaticGroup;

  /** Arcade static physics group holding interactive triggers (e.g. ladders). */
  private passThroughGroup?: Phaser.Physics.Arcade.StaticGroup;

  /**
   * Initializes the MapController and automatically appends border/frame blocks along the grid boundary.
   *
   * @param scene - The hosting BaseScene instance.
   * @param config - Initial cell configurations for interior structures.
   * @param scale - Size in pixels for each grid square.
   * @param gridX - Maximum X boundary in cells.
   * @param gridY - Maximum Y boundary in cells.
   */
  constructor(scene: BaseScene, config: MapConfig[], scale: number, gridX: number, gridY: number) {
    this.scene = scene;
    this.config = config;
    this.scale = scale;

    // Build top and bottom boundary frame cells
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

    // Build left and right boundary frame cells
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

  /**
   * Instantiates physics groups and spawns all {@link MapCell} instances declared in {@link config}.
   */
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

  /**
   * Registers an Arcade physics collision between a game object and the solid static group.
   *
   * @param gameObject - The game object (e.g. Player sprite) to collide with solid map cells.
   */
  addCollider(gameObject: Phaser.GameObjects.GameObject) {
    this.scene.physics.add.collider(gameObject, this.staticGroup!);
  }

  /**
   * Gets the static physics group containing all solid obstacles.
   *
   * @returns The Arcade static group for solid obstacles.
   */
  getStaticGroup() {
    return this.staticGroup!;
  }

  /**
   * Gets the pass-through physics group containing interactive climb triggers.
   *
   * @returns The Arcade static group for pass-through triggers.
   */
  getPassThroughGroup() {
    return this.passThroughGroup!;
  }

  /**
   * Registers an overlap trigger between a game object and the pass-through group (e.g. ladders).
   *
   * @param gameObject - Target game object to test for overlaps.
   * @param callBackFn - Callback invoked when an overlap occurs.
   * @param callbackContext - Context object under which the callback is executed.
   */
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
