import { Planner } from "../components/planner";
import fares from "../data/demo-fares.json";

export default function Page() {
  return <Planner snapshot={fares} />;
}
