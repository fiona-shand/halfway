import type { RankedCandidate } from "./types";

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** One sentence on why the first destination won. Expects candidates ranked best first. */
export function explainWinner(ranked: readonly RankedCandidate[]): string | null {
  const winner = ranked[0];
  if (!winner) return null;

  const total = (c: RankedCandidate) => c.burdenA + c.burdenB;
  const lowest = ranked.reduce((best, c) => (total(c) < total(best) ? c : best));
  const extra = Math.round(total(winner) - total(lowest));

  if (extra <= 0) {
    return "Nowhere else costs the two of you less once fares and travel time are added up.";
  }
  // With fairness capped at 1, beating a lower total always means a smaller gap.
  return `It costs the two of you ${usd(extra)} more than ${lowest.name} once travel time is counted, but the trip is split more evenly.`;
}
