/** One person's round trip to a destination. Staying home is `{ fareUsd: 0, travelHours: 0 }`. */
export type Trip = {
  fareUsd: number;
  travelHours: number;
};

export type Candidate = {
  id: string;
  name: string;
  /** null when no fare was found. */
  tripA: Trip | null;
  tripB: Trip | null;
};

export type ScoringOptions = {
  /** What an hour of travel is worth, in dollars. */
  hourlyValueUsd: number;
  /** 0 ranks by lowest combined burden, 1 by whoever has it worse. */
  fairness: number;
};

export type RankedCandidate = Candidate & {
  burdenA: number;
  burdenB: number;
  score: number;
};

export type Ranking = {
  /** Best first. */
  ranked: RankedCandidate[];
  /** Missing at least one fare, so there is nothing honest to rank them on. */
  unpriced: Candidate[];
};
