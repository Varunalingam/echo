# Architecture Documentation

## 1. Project Overview

**Echo** is a 2D side-scrolling platformer/simulation game built with **Phaser 4** and modern **TypeScript**. The core mechanic revolves around the simulation of temporal "echoes" — where the player records their movement trajectories and creates looping secondary clones ("echoes") of themselves to navigate obstacles, solve puzzles, climb vertical terrain, and reach the exit portal.

The project is structured around high-performance, modern web standards:
- **Game Engine**: [Phaser](https://phaser.io/) (v4.2.1) utilizing WebGL rendering with automated responsive scaling and Arcade physics.
- **Build System & Dev Server**: [Vite](https://vite.dev/) (v8.x) providing Instant Hot Module Replacement (HMR) and optimized ES module bundling.
- **Language**: [TypeScript](https://www.typescriptlang.org/) (v7.x) configured with modern compiler options including `verbatimModuleSyntax`, `erasableSyntaxOnly`, and ESM resolution.
- **Fast Rust-based Tooling**: [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) for lightning-fast linting and [Oxfmt](https://oxc.rs/) for automated code formatting.
- **Testing**: [Vitest](https://vitest.dev/) (v5.x) with browser-driven testing via Playwright (`@vitest/browser-playwright`).

---

## 2. Directory & File Structure

Below is an overview of the directory layout and key source files across the repository:

```text
echo/
├── docs/
│   ├── ARCHITECTURE.MD            # Detailed architecture, folder structure & subsystems
│   ├── CONTRIBUTING.MD            # Development workflows, coding standards & guidelines
│   └── MODULES.MD                 # Comprehensive module-by-module & file-by-file reference
├── public/
│   ├── assets/                    # Static game assets (spritesheets, textures, icons)
│   │   ├── logo.png
│   │   ├── spritesheets/          # Spritesheets for characters and entities
│   │   │   ├── map.png            # 245x245 spritesheet for level tiles & platforms
│   │   │   └── stick-man.png      # 245x245 spritesheet with character animation frames
│   │   ├── typescript.svg
│   │   └── vite.svg
│   └── favicon.svg                # Browser favicon
├── src/
│   ├── game/
│   │   ├── controllers/           # Input polling, player orchestration, replay, and map grid
│   │   │   ├── input-controller/  # Normalized keyboard input abstraction
│   │   │   │   ├── configurations.ts
│   │   │   │   ├── input-controller.ts
│   │   │   │   └── types.ts
│   │   │   ├── map-controller/    # Grid level generation, boundaries & collision groups
│   │   │   │   ├── configurations.ts
│   │   │   │   ├── functions.ts
│   │   │   │   ├── map-controller.ts
│   │   │   │   └── types.ts
│   │   │   └── player-controller/ # Player management and time-loop echo recording & replay
│   │   │       ├── player-controller.ts
│   │   │       ├── player.ts
│   │   │       └── types.ts
│   │   ├── game-objects/          # Modular Phaser game objects & simulation entities
│   │   │   ├── map-cell/          # Composite tile entity with static/animated visuals
│   │   │   │   ├── map-cell.ts
│   │   │   │   └── types.ts
│   │   │   ├── physics-part/      # Sub-cell colliders & pass-through climbing triggers
│   │   │   │   ├── physics-part.ts
│   │   │   │   └── types.ts
│   │   │   ├── stick-man/         # StickMan character sprite, animations & movement state machine
│   │   │   │   ├── configurations.ts
│   │   │   │   ├── stick-man.ts
│   │   │   │   └── types.ts
│   │   │   └── test-setup-scene.ts# Test fixture providing in-memory canvas dummy textures
│   │   ├── scenes/                # Phaser Scenes (BaseScene, TestScene, etc.)
│   │   │   ├── base-scene/        # Base scene with asset preloader & controller integration
│   │   │   │   ├── base-scene.ts
│   │   │   │   └── types.ts
│   │   │   └── test-scene/        # Interactive scene demonstrating players, map, and echoes
│   │   │       ├── configurations.ts
│   │   │       └── test-scene.ts
│   │   ├── utils/                 # Game utility modules
│   │   │   └── sprite/            # Sprite metadata registries & animation generator helpers
│   │   │       ├── configurations.ts
│   │   │       ├── functions.ts
│   │   │       └── types.ts
│   │   └── main.ts                # Phaser Game instance configuration & factory function
│   ├── main.ts                    # DOM entry point; initializes game on DOMContentLoaded
│   └── style.css                  # Global CSS reset and canvas container styling
├── AGENTS.MD                      # Operational rules & mandatory checks for AI agents
├── index.html                     # HTML page template containing #game-container
├── package.json                   # NPM dependencies, scripts, and package metadata
├── tsconfig.json                  # TypeScript compiler settings
├── vitest.browser.config.ts       # Vitest browser runner config (Playwright provider)
└── vitest.config.ts               # Vitest root test runner configuration
```

---

## 3. Subsystem Breakdown

### 3.1. DOM Initialization & Application Bootstrap
The application boots from [`index.html`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/index.html), mounting the canvas container:
```html
<div id="game-container"></div>
```
[`src/main.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/main.ts) listens for `DOMContentLoaded` and executes the game factory:
```ts
import { echo } from "./game/main.ts";

document.addEventListener("DOMContentLoaded", () => {
  echo();
});
```

### 3.2. Phaser Game Configuration (`src/game/main.ts`)
The Phaser instance is configured in [`src/game/main.ts`](file:///Users/varun/Library/CloudStorage/GoogleDrive-varunalingam.v@gmail.com/Other%20computers/My%20Laptop/Dev/TypeScript/echo/src/game/main.ts) using `Phaser.Types.Core.GameConfig`:
- **Renderer**: `WEBGL` rendered into `#game-container` with background color `#FFFFFF`.
- **Dimensions & Scaling**: Base resolution of `1024 x 768` using `Scale.RESIZE` and `Scale.CENTER_BOTH`.
- **Arcade Physics**: Enabled with `debug: true`, 60 FPS target, and full bounding box collision flags (`up`, `down`, `left`, `right`).
- **Input System**: Keyboard input enabled (`input.keyboard: true`).
- **Factory Export**: `echo: () => Game = () => new Game(config)`.

### 3.3. Scenes Layer (`src/game/scenes/`)
Scenes inherit from a unified base class to streamline asset preloading, input handling, and map grid integration:

#### `BaseScene` (`src/game/scenes/base-scene/`)
- Encapsulates asset preloading by accepting an array of `SpriteConfig` descriptors (pairing a `Sprite` key with `SpriteProps`).
- In `preload()`, iterates over configured sprites and automatically calls `this.load.spritesheet(...)` for spritesheets.
- Owns an `InputController` instance and a `MapController` instance:
  - Initializes keyboard listeners in `preload()` and triggers `inputController.update()` every frame during `update()`.
  - Configures map dimensions, grid coordinates, and scaling.

#### `TestScene` (`src/game/scenes/test-scene/`)
- Extends `BaseScene` and declares its required assets (`Sprite.StickMan` and `Sprite.Map`).
- Configures a 10x6 level grid with concrete blocks, ladders, and edge climb points using `mapConfig()`.
- Instantiates a `PlayerController` configured at initial spawn coordinates `(1, 4)`, speed factor 1, gravity 10, and max concurrent players (`maxPlayers: 3`).
- Renders an in-game HUD timer tracking elapsed simulation seconds.

---

### 3.4. Controllers Layer (`src/game/controllers/`)
The controllers layer abstracts hardware inputs, coordinates level collisions, and drives the game's temporal echo mechanics.

```mermaid
flowchart TD
    subgraph Inputs
        KB["Keyboard (WASD / Arrows / Space / Shift / Ctrl / E / Esc)"] --> IC["InputController"]
    end

    subgraph Simulation
        IC --> PC["PlayerController"]
        PC --> P1["Active Player (Records Movements)"]
        PC --> P0["Echo Clones (Replay Loop)"]
        P1 --> SM1["StickMan Sprite"]
        P0 --> SM0["StickMan Sprite"]
    end

    subgraph Environment
        MC["MapController"] --> StaticGroup["StaticGroup (Solid Colliders)"]
        MC --> PassThroughGroup["PassThroughGroup (Ladders / Ledges)"]
        StaticGroup --> MapCells["MapCell Instances"]
        PassThroughGroup --> PhysicsParts["PhysicsPart Triggers"]
    end

    P1 -.->|Collides with| StaticGroup
    P1 -.->|Climbs via| PassThroughGroup
    P0 -.->|Replays climb with| PassThroughGroup
```

#### `InputController` (`src/game/controllers/input-controller/`)
- Normalizes keyboard inputs into an `actions: InputAction` object with boolean flags:
  - `LEFT` / `RIGHT` / `UP` / `DOWN`: Continuous directional movements (WASD and arrow keys).
  - `JUMP`: Single-frame trigger (Space).
  - `ACTION`: Single-frame trigger (E / Alt key) to spawn an echo clone.
  - `CROUCH` / `RUN` / `ATTACK`: Continuous modifier and action keys.
  - `keydown-ESC`: Emits `"toggle-pause"` event on the scene.

#### `Player` & `PlayerController` (`src/game/controllers/player-controller/`)
- **`Player` Entity**:
  - Operates in one of two states:
    - **Primary (`isMain = true`)**: Consumes active keyboard inputs, updates physics, evaluates ladder boundaries, and records timestamped states to `playerMovement: PlayerMovement[]`.
    - **Secondary (`isMain = false`)**: Cycles through the recorded `playerMovement[]` queue relative to `(time - startFrame) % loopDuration`, replaying past actions and animations.
  - **Ladder Climbing Mechanics**:
    - Detects overlap with `PhysicsPart` pass-through triggers.
    - When climbing up (`StickManDirection.Forward`) or down (`Reverse`), snaps the player's position to `startUp` or `startDown` entry coordinates and disables body gravity (`setGravityY(0)`).
    - When reaching `endUp` or `endDown` boundaries, cleanly snaps the player to `targetUp` or `targetDown` coordinates, transitions animation back to `Walk`, and restores gravity.
- **`PlayerController` Orchestrator**:
  - Initializes the primary player at time 0.
  - On receiving `ACTION` input, calls `makePlayerSecondary(time)` on the active player and spawns a fresh primary player at the spawn position.
  - Automatically destroys the oldest clone when `maxPlayers` limit is reached.

#### `MapController` (`src/game/controllers/map-controller/`)
- Builds bounding frame walls (`FloorMapType.Frame`) around the grid perimeter automatically.
- Instantiates a `MapCell` for each entry in `MapConfig[]`.
- Houses two Arcade Physics static groups:
  - `staticGroup`: Solid obstacle colliders (adds full-tile or sub-tile static colliders).
  - `passThroughGroup`: Interactive climbable elements (ladders and ledge entry points).
- Exposes `addCollider(gameObject)` and `checkPassThroughOverlap(gameObject, callback, context)`.

---

### 3.5. Game Objects Subsystem (`src/game/game-objects/`)

#### `StickMan` (`src/game/game-objects/stick-man/`)
- Extends `Phaser.Physics.Arcade.Sprite` with a custom bounding box sized to 50% width for tight, responsive collision physics.
- Registers 31 animation sequences: locomotion, crouching, jumps, climbing, wall hangs, attacks, and falling.
- `movement({ action, direction })`:
  - Consults the declarative `playerMovement` matrix.
  - Intelligently chains transitional animations (`startAnimation` and `endAnimation`) before looping animations.
  - Preserves jump silhouettes without jarring frame interruptions.
  - Applies directional velocities scaled by the character's speed factor.

#### `MapCell` (`src/game/game-objects/map-cell/`)
- Extends `Phaser.GameObjects.Sprite` to represent an individual level grid cell.
- Configurable via `TextureConfig` (static sprite frame or multi-frame animation sequence).
- Configurable via `PhysicsConfig`:
  - `isWholeStatic`: Adds the entire cell sprite to the scene's static group.
  - `staticPart`: Spawns sub-cell static `PhysicsPart` colliders.
  - `passThroughPart`: Spawns sub-cell `PhysicsPart` pass-through triggers.

#### `PhysicsPart` (`src/game/game-objects/physics-part/`)
- Extends `Phaser.GameObjects.Rectangle`.
- Computes exact world positions based on normalized cell bounds (`startX`, `startY`, `endX`, `endY`).
- For pass-through parts, converts relative navigation coordinates into scaled world-space `Phaser.Math.Vector2` targets (`startUp`, `endUp`, `targetUp`, `startDown`, `endDown`, `targetDown`).

#### `TestSetupScene` (`src/game/game-objects/test-setup-scene.ts`)
- Headless testing fixture that generates in-memory HTML5 Canvas dummy textures for spritesheets.
- Enables fast, headless Vitest unit and integration testing without requiring external PNG assets or web servers.

---

### 3.6. Sprite Utilities (`src/game/utils/sprite/`)
- **`Sprite` & `SpriteType` (`types.ts`)**: Strongly-typed constants identifying textures (`StickMan`, `Map`) and asset formats (`Sprite`, `SpriteSheet`).
- **`spriteProperties` Registry (`configurations.ts`)**: Centralized asset directory mapping keys to asset URLs and frame dimensions.
- **`createSpriteAnimations` Helper (`functions.ts`)**: Batch registration utility that maps animation descriptors to Phaser's native `AnimationState`, handling frame slicing and frame order reversal.

---

## 4. Architecture Data Flow & Replay Loop

```mermaid
sequenceDiagram
    autonumber
    actor User as Player / Input
    participant IC as InputController
    participant PC as PlayerController
    participant P1 as Player 1 (Active)
    participant SM1 as StickMan (P1 Sprite)
    participant P0 as Player 0 (Echo Clone)
    participant SM0 as StickMan (P0 Sprite)
    participant MC as MapController / PhysicsPart

    User->>IC: Key presses (WASD, Space, Shift, Ctrl)
    IC->>PC: update() polls action flags
    PC->>P1: update(time)
    alt On Ladder Overlap
        P1->>MC: Check ladder overlap & bounds
        P1->>P1: Snap to startUp / disable gravity
        P1->>SM1: movement({ action: ClimbC, direction: Forward })
    else Ground Movement
        P1->>P1: Record timestamped movement in playerMovement[]
        P1->>SM1: movement({ action, direction }) -> setVelocity & play animation
    end

    opt Echo Spawn (Key E / ACTION pressed)
        User->>IC: Press E
        IC->>PC: ACTION active
        PC->>P1: makePlayerSecondary(time)
        Note over P1: Trajectory frozen; snaps to spawn as Echo Clone (P0)
        PC->>PC: Spawn new active Player (P1) at start position
    end

    loop Every Frame Tick
        PC->>P0: update(time)
        P0->>P0: Calculate replay offset: (time - startFrame) % loopRange
        P0->>SM0: movement() replaying recorded frame action, snapping & velocity
        PC->>P1: update(time) with current User input
    end
```

---

## 5. Build, Linting, & Testing Pipelines

1. **Development (`npm run dev`)**: Vite starts a rapid development server with HMR.
2. **Build (`npm run build`)**: Executes `tsc` for TypeScript type verification followed by `vite build` to bundle production assets into `dist/`.
3. **Format & Lint (`npm run format`)**:
   - `oxfmt`: High-speed code formatting per `.oxfmtrc.json`.
   - `oxlint --fix`: Fast Rust-based linter enforcing correctness rules per `.oxlintrc.json`.
4. **Testing (`npm test` & `npm run test:browser`)**:
   - `vitest.config.ts`: Automated test suite executed in single-run mode via `npm test`.
   - `vitest.browser.config.ts`: Dedicated browser testing environment using Playwright for canvas rendering and game loop behavior.
