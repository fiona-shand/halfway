import type { Candidate, RankedCandidate, Ranking, ScoringOptions, Trip } from "./types";

export const DEFAULT_OPTIONS: ScoringOptions = { hourlyValueUsd: 25, fairness: 0.5 };

/** A trip's fare plus the value of the time it takes, in dollars. */
export function burden(trip: Trip, hourlyValueUsd: number): number {
  return trip.fareUsd + hourlyValueUsd * trip.travelHours;
}

/**
 * Combined burden plus a penalty for how unevenly it falls. Lower is better.
 *
 * Fairness is capped at 1, where this equals 2 * max(a, b). Above that, making
 * the better-off person's trip worse would improve the score.
 */
export function score(burdenA: number, burdenB: number, fairness: number): number {
  if (!(fairness >= 0 && fairness <= 1)) {
    throw new RangeError(`fairness must be between 0 and 1, got ${fairness}`);
  }
  return burdenA + burdenB + fairness * Math.abs(burdenA - burdenB);
}

export function rankCandidates(
  candidates: readonly Candidate[],
  options: ScoringOptions = DEFAULT_OPTIONS,
): Ranking {
  const { hourlyValueUsd, fairness } = options;
  if (!(Number.isFinite(hourlyValueUsd) && hourlyValueUsd >= 0)) {
    throw new RangeError(`hourlyValueUsd must be zero or more, got ${hourlyValueUsd}`);
  }

  const ranked: RankedCandidate[] = [];
  const unpriced: Candidate[] = [];

  for (const candidate of candidates) {
    const { tripA, tripB } = candidate;
    if (!tripA || !tripB) {
      unpriced.push(candidate);
      continue;
    }
    const burdenA = burden(tripA, hourlyValueUsd);
    const burdenB = burden(tripB, hourlyValueUsd);
    ranked.push({ ...candidate, burdenA, burdenB, score: score(burdenA, burdenB, fairness) });
  }

  ranked.sort((x, y) => x.score - y.score);
  return { ranked, unpriced };
}
