# Module & File Reference Guide

This document provides a comprehensive, file-by-file reference of all production source files in the **Echo** codebase. It outlines the architectural role, exported classes, interfaces, configuration dictionaries, and key methods for each module.

---

## Table of Contents

1. [Application Bootstrap & Engine Configuration](#1-application-bootstrap--engine-configuration)
   - [`src/main.ts`](#srcmaints)
   - [`src/game/main.ts`](#srcgamemaints)
2. [Scenes Subsystem](#2-scenes-subsystem)
   - [`src/game/scenes/base-scene/types.ts`](#srcgamescenesbase-scenetypests)
   - [`src/game/scenes/base-scene/base-scene.ts`](#srcgamescenesbase-scenebase-scenets)
   - [`src/game/scenes/test-scene/configurations.ts`](#srcgamescenestest-sceneconfigurationsts)
   - [`src/game/scenes/test-scene/test-scene.ts`](#srcgamescenestest-scenetest-scenets)
3. [Controllers Subsystem](#3-controllers-subsystem)
   - [Input Controller](#input-controller)
     - [`src/game/controllers/input-controller/types.ts`](#srcgamecontrollersinput-controllertypests)
     - [`src/game/controllers/input-controller/configurations.ts`](#srcgamecontrollersinput-controllerconfigurationsts)
     - [`src/game/controllers/input-controller/input-controller.ts`](#srcgamecontrollersinput-controllerinput-controllerts)
   - [Player Controller & Echo Replay Engine](#player-controller--echo-replay-engine)
     - [`src/game/controllers/player-controller/types.ts`](#srcgamecontrollersplayer-controllertypests)
     - [`src/game/controllers/player-controller/player.ts`](#srcgamecontrollersplayer-controllerplayerts)
     - [`src/game/controllers/player-controller/player-controller.ts`](#srcgamecontrollersplayer-controllerplayer-controllerts)
   - [Map Controller & Grid Architecture](#map-controller--grid-architecture)
     - [`src/game/controllers/map-controller/types.ts`](#srcgamecontrollersmap-controllertypests)
     - [`src/game/controllers/map-controller/configurations.ts`](#srcgamecontrollersmap-controllerconfigurationsts)
     - [`src/game/controllers/map-controller/functions.ts`](#srcgamecontrollersmap-controllerfunctionsts)
     - [`src/game/controllers/map-controller/map-controller.ts`](#srcgamecontrollersmap-controllermap-controllerts)
4. [Game Objects Subsystem](#4-game-objects-subsystem)
   - [Physics Part](#physics-part)
     - [`src/game/game-objects/physics-part/types.ts`](#srcgamegame-objectsphysics-parttypests)
     - [`src/game/game-objects/physics-part/physics-part.ts`](#srcgamegame-objectsphysics-partphysics-partts)
   - [Map Cell](#map-cell)
     - [`src/game/game-objects/map-cell/types.ts`](#srcgamegame-objectsmap-celltypests)
     - [`src/game/game-objects/map-cell/map-cell.ts`](#srcgamegame-objectsmap-cellmap-cellts)
   - [StickMan Character Entity](#stickman-character-entity)
     - [`src/game/game-objects/stick-man/types.ts`](#srcgamegame-objectsstick-mantypests)
     - [`src/game/game-objects/stick-man/configurations.ts`](#srcgamegame-objectsstick-manconfigurationsts)
     - [`src/game/game-objects/stick-man/stick-man.ts`](#srcgamegame-objectsstick-manstick-mants)
   - [Test Setup Fixture](#test-setup-fixture)
     - [`src/game/game-objects/test-setup-scene.ts`](#srcgamegame-objectstest-setup-scenets)
5. [Sprite Utilities Subsystem](#5-sprite-utilities-subsystem)
   - [`src/game/utils/sprite/types.ts`](#srcgameutilsspritetypests)
   - [`src/game/utils/sprite/configurations.ts`](#srcgameutilsspriteconfigurationsts)
   - [`src/game/utils/sprite/functions.ts`](#srcgameutilsspritefunctionsts)

---

## 1. Application Bootstrap & Engine Configuration

### `src/main.ts`
- **Location**: [`src/main.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/main.ts)
- **Role**: Browser DOM entry point.
- **Description**: Listens for the `DOMContentLoaded` event on the window document and invokes the `echo()` factory function to initialize the game canvas in `#game-container`.
- **Dependencies**: Imports `echo` from [`src/game/main.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/main.ts).

### `src/game/main.ts`
- **Location**: [`src/game/main.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/main.ts)
- **Role**: Phaser engine configuration and instantiation.
- **Exports**:
  - `echo: () => Phaser.Game`: Factory function returning a newly instantiated `Phaser.Game`.
- **Configuration Highlights**:
  - **Renderer**: `Phaser.WEBGL` targeting `<div id="game-container"></div>` with `#FFFFFF` background.
  - **Scale**: Base dimensions 1024x768, `Scale.RESIZE` mode with `Scale.CENTER_BOTH`.
  - **Physics**: Arcade physics, 60 FPS, debug wireframes enabled, 4-directional boundary checks.
  - **Scenes**: Boots `TestScene`.
  - **Input**: Hardware keyboard enabled.

---

## 2. Scenes Subsystem

### `src/game/scenes/base-scene/types.ts`
- **Location**: [`src/game/scenes/base-scene/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/scenes/base-scene/types.ts)
- **Role**: Scene configuration type definitions.
- **Exports**:
  - `SpriteConfig`: Type combining `SpriteProps` with `{ key: Sprite }` to declare sprite assets required by a scene.

### `src/game/scenes/base-scene/base-scene.ts`
- **Location**: [`src/game/scenes/base-scene/base-scene.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/scenes/base-scene/base-scene.ts)
- **Role**: Common scene base class.
- **Exports**:
  - `class BaseScene extends Phaser.Scene`:
    - `inputController: InputController`: Manages keyboard state polling.
    - `mapController: MapController`: Manages tile grid layout and collision groups.
    - `preload()`: Iterates registered `SpriteConfig` descriptors, calls `this.load.spritesheet()`, and invokes `inputController.preload()`.
    - `update(time, delta)`: Ticks `inputController.update()`.

### `src/game/scenes/test-scene/configurations.ts`
- **Location**: [`src/game/scenes/test-scene/configurations.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/scenes/test-scene/configurations.ts)
- **Role**: Test scene level data and asset manifest.
- **Exports**:
  - `sprites: SpriteConfig[]`: Preload descriptors for `StickMan` and `Map` spritesheets.
  - `mapConfig: () => MapConfig[]`: Factory generating the level layout from a 2D matrix containing concrete platforms, ladders (`ClimbTargetMapType.Ladder`), and platform climb ledges (`FloorL`, `FloorR`).

### `src/game/scenes/test-scene/test-scene.ts`
- **Location**: [`src/game/scenes/test-scene/test-scene.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/scenes/test-scene/test-scene.ts)
- **Role**: Interactive test scene.
- **Exports**:
  - `class TestScene extends BaseScene`:
    - `playerController: PlayerController`: Manages main and echo clones.
    - `timerText?: Phaser.GameObjects.Text`: Displays HUD elapsed time.
    - `create()`: Creates the map via `mapController.create()`, boots the player system via `playerController.create()`, and initializes HUD text.
    - `update(time, delta)`: Updates the player controller and refreshes timer display.

---

## 3. Controllers Subsystem

### Input Controller

#### `src/game/controllers/input-controller/types.ts`
- **Location**: [`src/game/controllers/input-controller/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/input-controller/types.ts)
- **Role**: Input action identifiers and state structures.
- **Exports**:
  - `Input`: Object enum of normalized actions (`LEFT`, `RIGHT`, `UP`, `DOWN`, `JUMP`, `CROUCH`, `ACTION`, `RUN`, `ATTACK`).
  - `Inputs: Input[]`: Array of all available input keys.
  - `InputAction`: `Record<Input, boolean>` containing current boolean flags.
  - `InputConfig`: Configuration mapping each `Input` to keycodes and `continuous` boolean.
  - `InputState`: Internal key tracking and edge-detection dictionary.

#### `src/game/controllers/input-controller/configurations.ts`
- **Location**: [`src/game/controllers/input-controller/configurations.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/input-controller/configurations.ts)
- **Role**: Hardware key mapping dictionary.
- **Exports**:
  - `inputConfiguration: InputConfig`: Maps physical keys:
    - Directional (WASD + Arrows): Continuous.
    - `JUMP` (Space): Single press (`continuous: false`).
    - `ACTION` (E / Alt): Single press (`continuous: false`).
    - `CROUCH` (C / Ctrl), `RUN` (Shift), `ATTACK` (F / Enter): Continuous.

#### `src/game/controllers/input-controller/input-controller.ts`
- **Location**: [`src/game/controllers/input-controller/input-controller.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/input-controller/input-controller.ts)
- **Role**: Input polling manager.
- **Exports**:
  - `class InputController`:
    - `inputAction: InputAction`: Exposes boolean flags for each input.
    - `preload()`: Binds Phaser keys and registers `keydown-ESC` to emit `"toggle-pause"`.
    - `update()`: Evaluates key down states, enforcing single-frame pulse for non-continuous keys.

---

### Player Controller & Echo Replay Engine

#### `src/game/controllers/player-controller/types.ts`
- **Location**: [`src/game/controllers/player-controller/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/player-controller/types.ts)
- **Role**: Trajectory recording structures.
- **Exports**:
  - `PlayerMovement`: Extends `StickManMovement` with a `time: number` timestamp.

#### `src/game/controllers/player-controller/player.ts`
- **Location**: [`src/game/controllers/player-controller/player.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/player-controller/player.ts)
- **Role**: Single player entity supporting both active and time-loop echo modes.
- **Exports**:
  - `class Player`:
    - **Dual Mode**:
      - `isMain = true`: Directly driven by `InputAction`. Appends movement to `playerMovement[]` history.
      - `isMain = false`: Echo clone replaying recorded movements relative to `startFrame` and `endFrame`.
    - **Mechanics**:
      - `makePlayerSecondary(time)`: Freezes active recording, snaps player back to spawn, and transitions entity into an echo clone.
      - `update(time)`: Routes to `updateActivePlayer()` or `updateReplayPlayer()`.
      - `destroy()`: Cleans up the underlying `StickMan` sprite.
      - **Ladder Climbing**: Snaps into ladder entry (`startUp`/`startDown`), cancels gravity while climbing, executes climbing animations, and snaps into exit target positions (`targetUp`/`targetDown`) upon reaching `endUp`/`endDown`.

#### `src/game/controllers/player-controller/player-controller.ts`
- **Location**: [`src/game/controllers/player-controller/player-controller.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/player-controller/player-controller.ts)
- **Role**: Orchestrates player instances and handles echo spawning.
- **Exports**:
  - `class PlayerController`:
    - `create()`: Spawns the initial primary player at time 0.
    - `update(time, delta)`: Ticks all active/echo players; upon `ACTION` input (`E` key), converts the active player to secondary and spawns a new main player.
    - Caps concurrent players at `maxPlayers`, destroying the oldest when exceeded.

---

### Map Controller & Grid Architecture

#### `src/game/controllers/map-controller/types.ts`
- **Location**: [`src/game/controllers/map-controller/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/map-controller/types.ts)
- **Role**: Tile and grid categorization enums and configuration types.
- **Exports**:
  - `MapType`: Enum of categories (`Floor`, `Platform`, `FloorTrap`, `ClimbTarget`).
  - `FloorMapType`: Subtypes (`Concrete`, `Frame`).
  - `FloorTrapMapType`: Subtypes (`Spikes`, `Lava`).
  - `ClimbTargetMapType`: Subtypes (`Ladder`, `FloorL`, `FloorR`).
  - `MapConfig`: Discriminated union declaring cell `gridPosition`, `mapType`, and `properties.identifier`.
  - `MapTextureConfig`: Registry schema for map tile textures.
  - `MapPhysicsConfig`: Registry schema for map tile physics and colliders.

#### `src/game/controllers/map-controller/configurations.ts`
- **Location**: [`src/game/controllers/map-controller/configurations.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/map-controller/configurations.ts)
- **Role**: Texture and physics definition registries for all map tiles.
- **Exports**:
  - `mapTextureConfiguration: MapTextureConfig`: Maps tiles to `Sprite.Map` frames (e.g. frame 0 for Concrete/Floor, frame 5 for Ladder, frame 7 for Frame).
  - `mapPhysicsConfiguration: MapPhysicsConfig`: Defines static collision flags and sub-cell pass-through zones with climb entry (`startUp`, `startDown`), end triggers (`endUp`, `endDown`), and destination snap points (`targetUp`, `targetDown`).

#### `src/game/controllers/map-controller/functions.ts`
- **Location**: [`src/game/controllers/map-controller/functions.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/map-controller/functions.ts)
- **Role**: Level generation helpers.
- **Exports**:
  - `addFloorHelper(mapConfig: MapConfig[], grid: (FloorMapType | null)[][]): MapConfig[]`: Converts a 2D grid matrix into flattened `MapConfig[]` with 1-indexed coordinates.

#### `src/game/controllers/map-controller/map-controller.ts`
- **Location**: [`src/game/controllers/map-controller/map-controller.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/controllers/map-controller/map-controller.ts)
- **Role**: Manages level boundary frames, tile generation, and physics groups.
- **Exports**:
  - `class MapController`:
    - `constructor(scene, config, scale, gridX, gridY)`: Automatically appends perimeter boundary frame cells around the grid perimeter.
    - `create()`: Creates `staticGroup` and `passThroughGroup`, instantiating a `MapCell` for each configured entry.
    - `addCollider(gameObject)`: Registers static collision against solid tiles.
    - `getStaticGroup()`: Returns the solid static group.
    - `getPassThroughGroup()`: Returns the pass-through static group.
    - `checkPassThroughOverlap(gameObject, callback, context)`: Registers overlap detection against pass-through climbable elements.

---

## 4. Game Objects Subsystem

### Physics Part

#### `src/game/game-objects/physics-part/types.ts`
- **Location**: [`src/game/game-objects/physics-part/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/physics-part/types.ts)
- **Role**: Sub-cell physics collision structures.
- **Exports**:
  - `PhysicsType`: Enum (`Static`, `PassThrough`).
  - `PassThroughPartType`: Enum (`ClimbL`, `ClimbR`, `ClimbC`).
  - `PhysicsPartConfig`: Static sub-box configuration.
  - `PassThroughPartConfig`: Climbable sub-box configuration with relative snap and target vectors.
  - `PassThroughPartProps`: Scaled world-space `Vector2` instances used during runtime simulation.

#### `src/game/game-objects/physics-part/physics-part.ts`
- **Location**: [`src/game/game-objects/physics-part/physics-part.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/physics-part/physics-part.ts)
- **Role**: Sub-cell collision rectangle game object.
- **Exports**:
  - `class PhysicsPart extends Phaser.GameObjects.Rectangle`:
    - Sub-cell rectangle positioned according to `startX`, `startY`, `endX`, and `endY`.
    - If `PassThrough`, translates relative coordinates into world-space vectors stored in `props`.

---

### Map Cell

#### `src/game/game-objects/map-cell/types.ts`
- **Location**: [`src/game/game-objects/map-cell/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/map-cell/types.ts)
- **Role**: MapCell physics descriptor.
- **Exports**:
  - `PhysicsConfig`: Declares `isWholeStatic`, `staticPart: PhysicsPartConfig[]`, and `passThroughPart: PassThroughPartConfig[]`.

#### `src/game/game-objects/map-cell/map-cell.ts`
- **Location**: [`src/game/game-objects/map-cell/map-cell.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/map-cell/map-cell.ts)
- **Role**: Composite tile sprite combining visuals, whole-cell colliders, and sub-cell physics parts.
- **Exports**:
  - `class MapCell extends Phaser.GameObjects.Sprite`:
    - Renders static frame or plays animation per `TextureConfig`.
    - Automatically adds itself to the `staticGroup` if `isWholeStatic` is true.
    - Spawns and registers child `PhysicsPart` entities for `staticPart` and `passThroughPart`.

---

### StickMan Character Entity

#### `src/game/game-objects/stick-man/types.ts`
- **Location**: [`src/game/game-objects/stick-man/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/stick-man/types.ts)
- **Role**: Character animation, action, and direction identifiers.
- **Exports**:
  - `StickManAnimation`: 31 named animation sequences (locomotion, crouching, jumping, wall hanging, climbing, attacks, drops, falls).
  - `StickManAction`: High-level actions (`Walk`, `Run`, `Jump`, `Crouch`, `ClimbL`, `ClimbR`, `ClimbC`, `Attack`, `Fall`, `FallEnd`, `Angel`).
  - `StickManDirection`: Facing direction (`Forward`, `Reverse`, `None`).
  - `StickManMovement`: Pair `{ action, direction }`.

#### `src/game/game-objects/stick-man/configurations.ts`
- **Location**: [`src/game/game-objects/stick-man/configurations.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/stick-man/configurations.ts)
- **Role**: Animation definitions and state transition matrix.
- **Exports**:
  - `animations: SpriteAnimation[]`: Sprite frame mappings for all 31 StickMan animations.
  - `playerMovement`: Matrix mapping `[StickManAction][StickManDirection]` to:
    - `playerAnimation`: Looping action animation.
    - `vX`, `vY`: Normalized directional velocity multipliers.
    - `startAnimation`, `endAnimation`: Optional transition animations.

#### `src/game/game-objects/stick-man/stick-man.ts`
- **Location**: [`src/game/game-objects/stick-man/stick-man.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/stick-man/stick-man.ts)
- **Role**: StickMan Arcade Physics sprite entity.
- **Exports**:
  - `class StickMan extends Phaser.Physics.Arcade.Sprite`:
    - Configures 50% width bounding box for tight collision resolution.
    - Registers character animations during construction.
    - `movement({ action, direction })`: Evaluates state transitions, chains `startAnimation`/`endAnimation`, sets physics body velocity, and plays target animation.

---

### Test Setup Fixture

#### `src/game/game-objects/test-setup-scene.ts`
- **Location**: [`src/game/game-objects/test-setup-scene.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/game-objects/test-setup-scene.ts)
- **Role**: In-memory headless test fixture.
- **Exports**:
  - `AdditionalSpriteConfig`: Options for registering extra test spritesheets.
  - `TestSetupSceneOptions`: Options including `onReady` and `additionalSprites`.
  - `class TestSetupScene extends Phaser.Scene`: Generates dummy HTML5 canvas spritesheets (preventing asset loading errors during headless test runs).
  - `createTestGame(options)`: Helper factory booting a headless `Phaser.Game` and returning a Promise with `{ game, scene }`.

---

## 5. Sprite Utilities Subsystem

### `src/game/utils/sprite/types.ts`
- **Location**: [`src/game/utils/sprite/types.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/utils/sprite/types.ts)
- **Role**: Sprite asset and animation interface definitions.
- **Exports**:
  - `Sprite`: Object enum (`StickMan`, `Map`).
  - `SpriteType`: Object enum (`Sprite`, `SpriteSheet`).
  - `SpriteProps`: Metadata containing format type, URL, and dimensions.
  - `SpriteAnimationFrames`: Contiguous slice of frames with optional reversal.
  - `SpriteAnimation`: Named animation descriptor with frame rate and loop repeat.
  - `SpriteStatic`: Static frame descriptor `{ spriteKey, frame }`.
  - `TextureConfig`: Discriminated union for static or animated textures.

### `src/game/utils/sprite/configurations.ts`
- **Location**: [`src/game/utils/sprite/configurations.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/utils/sprite/configurations.ts)
- **Role**: Global sprite metadata registry.
- **Exports**:
  - `spriteProperties: Record<Sprite, SpriteProps>`: Defines asset URLs, frame dimensions (245x245) for `StickMan` and `Map`.

### `src/game/utils/sprite/functions.ts`
- **Location**: [`src/game/utils/sprite/functions.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/utils/sprite/functions.ts)
- **Role**: Batch animation registration helper.
- **Exports**:
  - `createSpriteAnimations(animationState, spriteAnimations)`: Iterates `SpriteAnimation[]`, generates frame sequences (including reversed sequences), and registers them onto the scene's `AnimationState`.
