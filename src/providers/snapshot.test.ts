import { describe, expect, it } from "vitest";
import { rankCandidates } from "../core/scoring";
import { bestOption, candidatesFromSnapshot, worthwhileOptions } from "./snapshot";
import type { FareSnapshot } from "./snapshot";

const slow = { fareUsd: 300, travelHours: 30 };
const fast = { fareUsd: 500, travelHours: 16 };

describe("worthwhileOptions", () => {
  it("keeps real trade-offs and drops options beaten on both counts", () => {
    const beaten = { fareUsd: 520, travelHours: 18 };
    expect(worthwhileOptions([beaten, fast, slow, { ...slow }])).toEqual([slow, fast]);
  });
});

describe("bestOption", () => {
  it("picks the faster flight once time is worth enough", () => {
    expect(bestOption([slow, fast], 5)).toBe(slow);
    expect(bestOption([slow, fast], 25)).toBe(fast);
  });

  it("returns null with no options", () => {
    expect(bestOption([], 25)).toBeNull();
  });
});

describe("candidatesFromSnapshot", () => {
  // Invented fares.
  const snapshot: FareSnapshot = {
    capturedAt: "2027-01-01T00:00:00.000Z",
    departDate: "2027-03-12",
    returnDate: "2027-03-15",
    originA: "minneapolis",
    originB: "london",
    routes: [
      { from: "minneapolis", to: "london", options: [slow, fast] },
      { from: "minneapolis", to: "reykjavik", options: [fast] },
      { from: "london", to: "reykjavik", options: [{ fareUsd: 200, travelHours: 6 }] },
      { from: "minneapolis", to: "berlin", options: [slow] },
      { from: "london", to: "berlin", options: [] },
    ],
  };

  it("costs nothing to stay home", () => {
    const london = candidatesFromSnapshot(snapshot, 25).find((c) => c.id === "london");
    expect(london).toMatchObject({ tripA: fast, tripB: { fareUsd: 0, travelHours: 0 } });
  });

  it("leaves a destination unpriced when one person has no flight", () => {
    const { ranked, unpriced } = rankCandidates(candidatesFromSnapshot(snapshot, 25));
    expect(ranked.map((c) => c.id).sort()).toEqual(["london", "reykjavik"]);
    expect(unpriced.map((c) => c.id)).toEqual(["berlin"]);
  });
});
