# Architecture Documentation

## 1. Project Overview

**Echo** is a 2D side-scrolling platformer/simulation game built with **Phaser 4** and modern **TypeScript**. The core mechanic revolves around the simulation of temporal "echoes" — where the player records their movement trajectories and creates looping secondary clones ("echoes") of themselves to navigate obstacles, solve puzzles, and reach the exit portal.

The project is structured around high-performance, modern web standards:
- **Game Engine**: [Phaser](https://phaser.io/) (v4.2.1) utilizing WebGL rendering with automated responsive scaling and Arcade physics.
- **Build System & Dev Server**: [Vite](https://vite.dev/) (v8.x) providing Instant Hot Module Replacement (HMR) and optimized ES module bundling.
- **Language**: [TypeScript](https://www.typescriptlang.org/) (v7.x) configured with modern compiler options including `verbatimModuleSyntax`, `erasableSyntaxOnly`, and ESM resolution.
- **Fast Rust-based Tooling**: [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) for lightning-fast linting and [Oxfmt](https://oxc.rs/) for automated code formatting.
- **Testing**: [Vitest](https://vitest.dev/) (v5.x) with browser-driven testing via Playwright (`@vitest/browser-playwright`).

---

## 2. Directory & File Structure

Below is an overview of the directory layout and key files across the repository:

```text
echo/
├── docs/
│   ├── ARCHITECTURE.MD            # Detailed architecture, folder structure & subsystems
│   └── CONTRIBUTING.MD            # Development workflows, coding standards & guidelines
├── public/
│   ├── assets/                    # Static game assets (spritesheets, textures, audio, icons)
│   │   ├── logo.png
│   │   ├── spritesheets/          # Spritesheets for characters and entities
│   │   │   └── stick-man.png      # 245x245 spritesheet with 240 animation frames
│   │   ├── typescript.svg
│   │   └── vite.svg
│   └── favicon.svg                # Browser favicon
├── src/
│   ├── game/
│   │   ├── controllers/           # Input polling, player orchestration & echo replay logic
│   │   │   ├── input-controller/  # Normalized keyboard input abstraction
│   │   │   │   ├── input-controller.ts
│   │   │   │   └── types.ts
│   │   │   └── player-controller/ # Player management and time-loop echo recording & replay
│   │   │       └── player-controller.ts
│   │   ├── game-objects/          # Modular Phaser game objects & simulation entities
│   │   │   ├── stick-man/         # StickMan character sprite, animations & movement state machine
│   │   │   │   ├── configurations.ts
│   │   │   │   ├── stick-man.ts
│   │   │   │   └── types.ts
│   │   │   └── test-setup-scene.ts# Test fixture providing in-memory canvas dummy textures
│   │   ├── scenes/                # Phaser Scenes (BaseScene, TestScene, etc.)
│   │   │   ├── base-scene/        # Base scene with asset preloader & input controller integration
│   │   │   │   ├── base-scene.ts
│   │   │   │   └── types.ts
│   │   │   └── test-scene/        # Test scene demonstrating player & echo clone mechanics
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
├── .idea/                         # JetBrains / WebStorm IDE project workspace settings
├── .oxfmtrc.json                  # Oxfmt configuration
├── .oxlintrc.json                  # Oxlint rules and plugin configuration
├── AGENTS.MD                      # Operational rules & mandatory checks for AI agents
├── index.html                     # HTML page template containing #game-container
├── package.json                   # NPM dependencies, scripts, and package metadata
├── package-lock.json              # Deterministic NPM dependency lockfile
├── README.MD                      # Project overview, documentation index, and quick start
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
- **Renderer**: `WEBGL` rendered into `#game-container` with background color `#028af8`.
- **Dimensions & Scaling**: Base resolution of `1024 x 768` using `Scale.RESIZE` and `Scale.CENTER_BOTH`.
- **Arcade Physics**: Enabled with `debug: true`, 60 FPS target, and full bounding box collision flags (`up`, `down`, `left`, `right`).
- **Input System**: Keyboard input enabled (`input.keyboard: true`).
- **Factory Export**: `echo: () => Game = () => new Game(config)`.

### 3.3. Scenes Layer (`src/game/scenes/`)
Scenes inherit from a unified base class to streamline asset preloading and input handling:

#### `BaseScene` (`src/game/scenes/base-scene/`)
- Encapsulates asset preloading by accepting an array of `SpriteConfig` descriptors (pairing a `Sprite` key with `SpriteProperties`).
- In `preload()`, iterates over configured sprites and automatically calls `this.load.spritesheet(...)` for spritesheets.
- Owns an `InputController` instance: initializes keyboard listeners in `preload()` and triggers `inputController.update()` every frame during `update()`.

#### `TestScene` (`src/game/scenes/test-scene/`)
- Extends `BaseScene` and declares its required assets (such as `Sprite.StickMan`).
- Instantiates a `PlayerController` configured with initial spawn coordinates `(100, 100)`, scale, movement speed, and max concurrent players (`maxPlayers: 3`).
- Delegates creation and per-frame update ticks to the `PlayerController`.

### 3.4. Controllers Layer (`src/game/controllers/`)
The controllers layer abstracts hardware inputs and implements the game's signature temporal mechanics.

```mermaid
flowchart LR
    Keyboard["Keyboard Input (WASD / Arrows / Space / Shift / Ctrl / E / Esc)"] --> InputController["InputController (Normalizes Actions)"]
    InputController --> PlayerController["PlayerController (Manages Clones & Echo Spawning)"]
    PlayerController --> MainPlayer["Primary Player (Records Trajectory)"]
    PlayerController --> EchoClones["Secondary Players / Echoes (Replays Trajectory Loop)"]
    MainPlayer --> StickMan["StickMan Arcade Sprite"]
    EchoClones --> StickMan
```

#### `InputController` (`src/game/controllers/input-controller/`)
- Normalizes keyboard inputs into an `actions: InputAction` object with boolean flags:
  - `LEFT` / `RIGHT` / `UP` / `DOWN`: WASD and directional arrow keys.
  - `SPACE`: Jump action.
  - `SHIFT`: Run modifier.
  - `CONTROL`: Crouch modifier.
  - `ACTION` (`KeyCodes.E`): Spawns an echo clone / switches player.
  - `keydown-ESC`: Dispatches the `"toggle-pause"` event on the scene.
- Polled on every scene `update()` cycle to keep action flags up to date.

#### `PlayerController` & "Echo" Time-Loop Engine (`src/game/controllers/player-controller/`)
The core mechanic of **Echo** enables players to record trajectories and replay past actions concurrently:
- **`Player` Entity**:
  - Encapsulates an active or clone `StickMan` sprite instance and maintains a timestamped history: `playerMovement: PlayerMovement[]`.
  - **Primary Mode (`isMain = true`)**: Directly driven by user input. Movement state changes are appended to the history array and immediately applied to the sprite.
  - **Echo Mode Transition (`makePlayerSecondary(time)`)**: Freezes the trajectory recording, marks the player as secondary, resets its position to `(startX, startY)`, and sets playback loop bounds (`startFrame` to `endFrame`).
  - **Time-Loop Replay**: On each tick, secondary clones calculate their time offset within the loop window `(time - endFrame) % range` and sequentially cycle through recorded movements to recreate past actions.
- **`PlayerController` Orchestrator**:
  - Translates `inputController` flags into `StickManAction` (Jump, Run, Crouch, Walk) and `StickManDirection` (Forward, Reverse, None).
  - Listens for the `ACTION` input (`E` key): calls `makePlayerSecondary()` on the active player and spawns a fresh main player at the start point.
  - Enforces a maximum clone capacity (`maxPlayers`): when the limit is exceeded, the oldest echo is cleanly destroyed (`shift()!.destroy()`).

### 3.5. Game Objects & Animation State Machine (`src/game/game-objects/`)

#### `StickMan` (`src/game/game-objects/stick-man/`)
- Extends `Phaser.Physics.Arcade.Sprite` with custom arcade physics bounding box (width set to 50% frame width for tight collision response).
- Configures 26 granular animation sequences across directional movement, jumps, climbs, attacks, wall hangs, and crouch transitions:
  - **Locomotion**: `WalkL`, `WalkR`, `RunL`, `RunR`, `Idle`.
  - **Crouching**: `StartCrouchL`, `StartCrouchR`, `CrouchL`, `CrouchR`, `EndCrouchL`, `EndCrouchR`, `CrouchIdle`.
  - **Jumping & Falling**: `JumpL`, `JumpR`, `SJumpL`, `SJumpR`, `DropL`, `DropR`.
  - **Climbing & Wall Hanging**: `ClimbL`, `ClimbC`, `ClimbR`, `WallHangL`, `WallHangC`, `WallHangR`.
  - **Combat**: `AttackL`, `AttackR`.
- **Movement Matrix (`playerMovement`)**: Declarative mapping of `[StickManAction][StickManDirection]` to horizontal/vertical velocity multipliers (`vX`, `vY`), base animation (`playerAnimation`), and transitional start/end animations (`startAnimation`, `endAnimation`).
- **Animation Chaining**: `movement()` intelligently sequences animations:
  - Transition animations (e.g. `StartCrouch` or `EndCrouch`) are chained before looping locomotion animations.
  - Jump actions chain upcoming actions to preserve airborne silhouettes without jarring cancellations.

### 3.6. Sprite Utilities & Centralized Asset Registries (`src/game/utils/sprite/`)
- **`Sprite` & `SpriteType` (`types.ts`)**: Type-safe constants representing known sprites and asset formats (`Sprite` or `SpriteSheet`).
- **`spriteProperties` Registry (`configurations.ts`)**: Central registry associating sprite keys with metadata (asset URLs, frame widths, and frame heights).
- **`createSpriteAnimations` Helper (`functions.ts`)**: Batch registration utility that maps `SpriteAnimation` descriptors to Phaser's `AnimationState`. Supports multi-slice frame generation and frame reversal (`reverse: true` for left-facing actions).

### 3.7. Testing Fixtures & In-Memory Textures (`src/game/game-objects/test-setup-scene.ts`)
- **`TestSetupScene`**: Extends `Phaser.Scene` and provides `createDummySpriteSheet()` using in-memory HTML5 Canvas elements. This enables headless physics, collision, and animation testing in Vitest without requiring external image assets or HTTP servers.
- **`createTestGame`**: Helper factory that boots a headless `Phaser.Game` instance configured with `TestSetupScene` for automated tests.

---

## 4. Architecture Data Flow & Replay Loop

```mermaid
sequenceDiagram
    autonumber
    actor User as Player / Input
    participant IC as InputController
    participant PC as PlayerController
    participant P1 as Player 1 (Main)
    participant SM1 as StickMan (P1 Sprite)
    participant P0 as Player 0 (Echo Clone)
    participant SM0 as StickMan (P0 Sprite)

    User->>IC: Key presses (WASD, Space, Shift, Ctrl)
    IC->>PC: update() polls action flags
    PC->>P1: update(movement)
    P1->>P1: Record timestamped movement in playerMovement[]
    P1->>SM1: movement({ action, direction }) -> setVelocity & play animation

    opt Echo Spawn (Key E / ACTION pressed)
        User->>IC: Press E
        IC->>PC: ACTION active
        PC->>P1: makePlayerSecondary(time)
        Note over P1: Trajectory frozen; becomes Echo Clone (P0)
        PC->>PC: Spawn new Player (P1) at start position
    end

    loop Every Frame Tick
        PC->>P0: update(time)
        P0->>P0: Calculate loop offset: (time - endFrame) % range
        P0->>SM0: movement() replaying recorded frame action & velocity
        PC->>P1: update(time) with current User input
    end
```

---

## 5. Build, Linting, & Testing Pipelines

```
               [TypeScript Source (src/)]
                           │
       ┌───────────────────┼───────────────────┐
       ▼                   ▼                   ▼
[Vite Bundler]      [Oxlint & Oxfmt]    [Vitest & Playwright]
 (dev / build)      (format & lint)       (unit & browser)
```

1. **Development (`npm run dev`)**: Vite starts a rapid development server with HMR.
2. **Build (`npm run build`)**: Executes `tsc` to verify type safety without emitting files (`noEmit: true`), followed by `vite build` to bundle optimized production assets into `dist/`.
3. **Format & Lint (`npm run format`)**:
   - `oxfmt`: High-speed formatter.
   - `oxlint --fix`: Fast Rust-based linter enforcing correctness rules defined in `.oxlintrc.json`.
4. **Testing (`npm test` & `npm run test:browser`)**:
   - `vitest.config.ts`: General Vitest test suite configuration with Playwright Chromium runner.
   - `vitest.browser.config.ts`: Dedicated browser testing environment using Playwright for canvas rendering and game loop behavior.
