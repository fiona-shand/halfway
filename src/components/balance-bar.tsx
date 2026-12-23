import type { Trip } from "../core/types";

type Props = {
  tripA: Trip;
  tripB: Trip;
  hourlyValueUsd: number;
  /** Burden that fills one whole side. */
  scale: number;
};

/** Each person's burden, drawn outward from a shared midline. */
export function BalanceBar({ tripA, tripB, hourlyValueUsd, scale }: Props) {
  const width = (dollars: number) => ({ width: `${(dollars / scale) * 100}%` });
  return (
    <div className="bar" aria-hidden="true">
      <div className="half half-a">
        <span className="fare" style={width(tripA.fareUsd)} />
        <span className="time" style={width(tripA.travelHours * hourlyValueUsd)} />
      </div>
      <div className="half half-b">
        <span className="fare" style={width(tripB.fareUsd)} />
        <span className="time" style={width(tripB.travelHours * hourlyValueUsd)} />
      </div>
    </div>
  );
}
