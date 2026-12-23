import { Planner } from "../components/planner";
import { loadSavedTrips } from "../data/load-trips";
import { PAIRS } from "../data/trips";
import { buildMap } from "../map/build-map";

export default function Page() {
  const trips = loadSavedTrips();
  const maps = Object.fromEntries(
    PAIRS.filter((pair) => trips.some((t) => t.pairId === pair.id)).map((p) => [p.id, buildMap(p)]),
  );
  return <Planner trips={trips} maps={maps} />;
}
