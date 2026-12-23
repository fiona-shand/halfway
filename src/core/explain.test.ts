import { describe, expect, it } from "vitest";
import { explainWinner } from "./explain";
import { rankCandidates } from "./scoring";
import type { Candidate } from "./types";

const place = (name: string, a: number, b: number): Candidate => ({
  id: name,
  name,
  tripA: { fareUsd: a, travelHours: 0 },
  tripB: { fareUsd: b, travelHours: 0 },
});
const PLACES = [place("Lopsided", 0, 1000), place("Even", 600, 600)];

const explainAt = (fairness: number) =>
  explainWinner(rankCandidates(PLACES, { hourlyValueUsd: 0, fairness }).ranked);

describe("explainWinner", () => {
  it("credits the lowest total when the winner has it", () => {
    expect(explainAt(0)).toContain("Nowhere else costs the two of you less");
  });

  it("names the cheaper option and the extra cost when fairness decided it", () => {
    expect(explainAt(1)).toContain("$200 more than Lopsided");
  });

  it("has nothing to say with no destinations", () => {
    expect(explainWinner([])).toBeNull();
  });
});
