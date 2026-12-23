import { describe, expect, it } from "vitest";
import { getCity } from "./cities";
import { PAIRS, routesFor } from "./trips";

describe.each(PAIRS)("$id", (pair) => {
  it("uses known cities, each listed once", () => {
    const ids = [pair.originA, pair.originB, ...pair.destinations];
    expect(() => ids.forEach(getCity)).not.toThrow();
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("needs two searches per destination and one per home city", () => {
    const routes = routesFor(pair);
    expect(routes).toHaveLength(pair.destinations.length * 2 + 2);
    expect(routes.every((r) => r.from !== r.to)).toBe(true);
  });
});
