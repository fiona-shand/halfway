import { describe, expect, it } from "vitest";
import { rankCandidates, score } from "./scoring";
import type { Candidate } from "./types";

function candidate(name: string, a: [number, number], b: [number, number]): Candidate {
  return {
    id: name,
    name,
    tripA: { fareUsd: a[0], travelHours: a[1] },
    tripB: { fareUsd: b[0], travelHours: b[1] },
  };
}

// The worked example in SPEC.md. Fares are invented.
const EXAMPLE = [
  candidate("A stays", [0, 0], [650, 17.5]),
  candidate("B stays", [700, 17], [0, 0]),
  candidate("Reykjavik", [480, 12.5], [190, 6.5]),
  candidate("New York", [240, 6], [450, 15]),
  candidate("Boston", [260, 6.5], [470, 14]),
  candidate("Lisbon", [620, 22], [130, 5.5]),
];

function scoresAt(fairness: number): [string, number][] {
  return rankCandidates(EXAMPLE, { hourlyValueUsd: 25, fairness }).ranked.map((c) => [
    c.name,
    c.score,
  ]);
}

const BURDENS = [0, 1, 250, 251, 900, 2400];
const FAIRNESS = [0, 0.25, 0.5, 0.75, 1];

describe("worked example", () => {
  it("favours one person visiting the other when only the total matters", () => {
    expect(scoresAt(0)).toEqual([
      ["A stays", 1087.5],
      ["B stays", 1125],
      ["Reykjavik", 1145],
      ["New York", 1215],
      ["Boston", 1242.5],
      ["Lisbon", 1437.5],
    ]);
  });

  it("switches to meeting in the middle at the default", () => {
    expect(scoresAt(0.5)).toEqual([
      ["Reykjavik", 1365],
      ["New York", 1432.5],
      ["Boston", 1441.25],
      ["A stays", 1631.25],
      ["B stays", 1687.5],
      ["Lisbon", 1888.75],
    ]);
  });

  it("puts Boston ahead of New York when fairness matters most", () => {
    expect(scoresAt(1)).toEqual([
      ["Reykjavik", 1585],
      ["Boston", 1640],
      ["New York", 1650],
      ["A stays", 2175],
      ["B stays", 2250],
      ["Lisbon", 2340],
    ]);
  });
});

describe("score", () => {
  it("does not depend on who is A and who is B", () => {
    for (const a of BURDENS)
      for (const b of BURDENS)
        for (const f of FAIRNESS) expect(score(a, b, f)).toBe(score(b, a, f));
  });

  it("never improves when either person's trip gets worse", () => {
    for (const a of BURDENS)
      for (const b of BURDENS)
        for (const f of FAIRNESS) {
          expect(score(a + 100, b, f)).toBeGreaterThanOrEqual(score(a, b, f));
          expect(score(a, b + 100, f)).toBeGreaterThanOrEqual(score(a, b, f));
        }
  });

  it("depends only on the worse-off person at full fairness", () => {
    for (const a of BURDENS)
      for (const b of BURDENS) expect(score(a, b, 1)).toBe(2 * Math.max(a, b));
  });

  it.each([-0.1, 1.5, NaN])("rejects a fairness of %s", (f) => {
    expect(() => score(100, 200, f)).toThrow(RangeError);
  });
});

describe("rankCandidates", () => {
  it("lists destinations missing a fare separately instead of ranking them", () => {
    const missing: Candidate = {
      id: "oslo",
      name: "Oslo",
      tripA: { fareUsd: 1, travelHours: 1 },
      tripB: null,
    };
    const { ranked, unpriced } = rankCandidates([missing, ...EXAMPLE]);
    expect(ranked).toHaveLength(EXAMPLE.length);
    expect(unpriced).toEqual([missing]);
  });

  it.each([-1, NaN, Infinity])("rejects an hourly value of %s", (hourlyValueUsd) => {
    expect(() => rankCandidates(EXAMPLE, { hourlyValueUsd, fairness: 0.5 })).toThrow(RangeError);
  });
});
