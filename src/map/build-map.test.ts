import { describe, expect, it } from "vitest";
import { CITIES } from "../data/cities";
import { buildMap, MAP_SIZE } from "./build-map";

const map = buildMap("minneapolis", "london");

describe("buildMap", () => {
  it("centres the globe halfway between the two origins", () => {
    const a = map.cities["minneapolis"]!;
    const b = map.cities["london"]!;
    expect((a.x + b.x) / 2).toBeCloseTo(MAP_SIZE / 2, 0);
    expect((a.y + b.y) / 2).toBeCloseTo(MAP_SIZE / 2, 0);
  });

  it("has a route from both origins to every destination, except home", () => {
    for (const { id } of CITIES) {
      for (const origin of ["minneapolis", "london"]) {
        const route = map.routes[`${origin}>${id}`];
        if (id === origin) expect(route).toBeUndefined();
        else expect(route).toMatch(/^M/);
      }
    }
  });

  it("draws the routes starting at the origin", () => {
    const { x, y } = map.cities["london"]!;
    expect(map.routes["london>boston"]!.startsWith(`M${x},${y}`)).toBe(true);
  });
});
