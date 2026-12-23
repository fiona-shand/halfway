import { existsSync, readFileSync } from "node:fs";
import type { FareSnapshot } from "../providers/snapshot";
import { faresFile, PAIRS, STAYS } from "./trips";

export type SavedTrip = {
  pairId: string;
  stayId: string;
  stayLabel: string;
  snapshot: FareSnapshot;
};

/** Every trip whose fares have been captured. Runs at build time. */
export function loadSavedTrips(): SavedTrip[] {
  return PAIRS.flatMap((pair) =>
    STAYS.filter((stay) => existsSync(faresFile(pair, stay))).map((stay) => ({
      pairId: pair.id,
      stayId: stay.id,
      stayLabel: stay.label,
      snapshot: JSON.parse(readFileSync(faresFile(pair, stay), "utf8")) as FareSnapshot,
    })),
  );
}
