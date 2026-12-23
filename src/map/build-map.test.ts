import { describe, expect, it } from "vitest";
import { PAIRS } from "../data/trips";
import { buildMap, MAP_SIZE } from "./build-map";

describe.each(PAIRS)("map for $id", (pair) => {
  const { originA, originB } = pair;
  const map = buildMap(pair);

  it("centres the globe halfway between the two origins", () => {
    const a = map.cities[originA]!;
    const b = map.cities[originB]!;
    expect((a.x + b.x) / 2).toBeCloseTo(MAP_SIZE / 2, 0);
    expect((a.y + b.y) / 2).toBeCloseTo(MAP_SIZE / 2, 0);
  });

  it("has a route from both origins to every destination, except home", () => {
    for (const id of [originA, originB, ...pair.destinations]) {
      for (const origin of [originA, originB]) {
        const route = map.routes[`${origin}>${id}`];
        if (id === origin) expect(route).toBeUndefined();
        else expect(route).toMatch(/^M/);
      }
    }
  });

  it("draws the routes starting at the origin", () => {
    const { x, y } = map.cities[originB]!;
    expect(map.routes[`${originB}>${pair.destinations[0]}`]!.startsWith(`M${x},${y}`)).toBe(true);
  });
});
