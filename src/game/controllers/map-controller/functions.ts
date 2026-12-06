/**
 * @file Helper utilities for parsing grid matrices into map configurations.
 *
 * Provides batch transformation functions that translate 2D arrays of tile identifiers
 * into strongly-typed {@link MapConfig} arrays.
 */

import { type MapConfig, MapType } from "./types.ts";

/**
 * Populates a {@link MapConfig} array from a 2D grid matrix of tile types.
 *
 * Transforms (x, y) matrix coordinates to 1-indexed grid positions and categorizes
 * cells as either {@link MapType.Floor} or {@link MapType.ClimbTarget}.
 *
 * @param mapConfig - Target array to append generated configurations into.
 * @param grid - 2D matrix where each cell is a tile identifier or null for empty space.
 * @returns The mutated `mapConfig` array.
 */
export const addFloorHelper = (mapConfig: MapConfig[], grid: (MapType | null)[][]): MapConfig[] => {
  mapConfig.push(
    ...grid.flatMap((value: (MapType | null)[], y) => {
      return value
        .map((mapType: MapType | null, x): MapConfig | null => {
          if (mapType === null) return null;
          return {
            gridPosition: {
              x: x + 1,
              y: y + 1,
            },
            mapType: mapType!,
          };
        })
        .filter((i) => i !== null);
    }),
  );
  return mapConfig;
};
