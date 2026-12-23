import { Planner } from "../components/planner";
import fares from "../data/demo-fares.json";
import { buildMap } from "../map/build-map";

export default function Page() {
  return <Planner snapshot={fares} map={buildMap(fares.originA, fares.originB)} />;
}
