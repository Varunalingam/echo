import { FloorMapType, type MapConfig, MapType } from "./types.ts";

const floorTypes = [FloorMapType.Concrete, FloorMapType.Frame];

export const addFloorHelper = (
  mapConfig: MapConfig[],
  grid: (FloorMapType | null)[][],
): MapConfig[] => {
  mapConfig.push(
    ...grid.flatMap((value, y) => {
      return value
        .map((identifier, x): MapConfig | null => {
          if (identifier === null) return null;
          return {
            gridPosition: {
              x: x + 1,
              y: y + 1,
            },
            mapType: floorTypes.includes(identifier) ? MapType.Floor : MapType.ClimbTarget,
            properties: {
              identifier,
            },
          };
        })
        .filter((i) => i !== null);
    }),
  );
  return mapConfig;
};
