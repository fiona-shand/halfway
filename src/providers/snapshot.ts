import { burden } from "../core/scoring";
import type { Candidate, Trip } from "../core/types";
import { getCity } from "../data/cities";

/** Fares saved at one moment, so the public demo needs no API key. */
export type FareSnapshot = {
  /** ISO time of the oldest fare in the snapshot. */
  capturedAt: string;
  departDate: string;
  returnDate: string;
  originA: string;
  originB: string;
  routes: SnapshotRoute[];
};

export type SnapshotRoute = {
  from: string;
  to: string;
  /** Worthwhile fare and time trade-offs. Empty when no flight was found. */
  options: Trip[];
};

const HOME: Trip = { fareUsd: 0, travelHours: 0 };

/** Drops any option that another one matches or beats on both fare and time. */
export function worthwhileOptions(options: readonly Trip[]): Trip[] {
  const sorted = [...options].sort(
    (x, y) => x.fareUsd - y.fareUsd || x.travelHours - y.travelHours,
  );
  const kept: Trip[] = [];
  let fastest = Infinity;
  for (const option of sorted) {
    if (option.travelHours < fastest) {
      kept.push(option);
      fastest = option.travelHours;
    }
  }
  return kept;
}

/** The best option for someone who values their time at this rate. */
export function bestOption(options: readonly Trip[], hourlyValueUsd: number): Trip | null {
  let best: Trip | null = null;
  for (const option of options) {
    if (!best || burden(option, hourlyValueUsd) < burden(best, hourlyValueUsd)) best = option;
  }
  return best;
}

export function candidatesFromSnapshot(
  snapshot: FareSnapshot,
  hourlyValueUsd: number,
): Candidate[] {
  const optionsByRoute = new Map(snapshot.routes.map((r) => [`${r.from}>${r.to}`, r.options]));

  const tripFor = (origin: string, destination: string): Trip | null =>
    origin === destination
      ? HOME
      : bestOption(optionsByRoute.get(`${origin}>${destination}`) ?? [], hourlyValueUsd);

  const destinations = new Set(snapshot.routes.map((r) => r.to));
  return [...destinations].map((id) => ({
    id,
    name: getCity(id).name,
    tripA: tripFor(snapshot.originA, id),
    tripB: tripFor(snapshot.originB, id),
  }));
}
