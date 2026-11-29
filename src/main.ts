/**
 * @file Application DOM entry point.
 *
 * Listens for the browser's `DOMContentLoaded` event and boots the Phaser
 * game instance by invoking the {@link echo} factory function.
 */

import { echo } from "./game/main.ts";

document.addEventListener("DOMContentLoaded", () => {
  echo();
});
