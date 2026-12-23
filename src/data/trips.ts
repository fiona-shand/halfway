/** Two home cities and the places worth considering between them. */
export type Pair = {
  id: string;
  originA: string;
  originB: string;
  destinations: readonly string[];
};

export type Stay = {
  id: string;
  label: string;
  departDate: string;
  returnDate: string;
};

export const PAIRS: readonly Pair[] = [
  {
    id: "minneapolis-london",
    originA: "minneapolis",
    originB: "london",
    destinations: [
      "reykjavik",
      "dublin",
      "edinburgh",
      "boston",
      "new-york",
      "montreal",
      "toronto",
      "washington-dc",
      "chicago",
      "miami",
      "amsterdam",
      "paris",
      "lisbon",
      "madrid",
      "barcelona",
      "rome",
      "copenhagen",
      "berlin",
    ],
  },
  {
    id: "new-york-los-angeles",
    originA: "new-york",
    originB: "los-angeles",
    destinations: [
      "chicago",
      "denver",
      "dallas",
      "austin",
      "nashville",
      "new-orleans",
      "miami",
      "las-vegas",
      "san-francisco",
      "seattle",
      "mexico-city",
      "toronto",
    ],
  },
  {
    id: "london-singapore",
    originA: "london",
    originB: "singapore",
    destinations: [
      "istanbul",
      "athens",
      "cairo",
      "dubai",
      "doha",
      "muscat",
      "delhi",
      "mumbai",
      "colombo",
      "male",
      "bangkok",
      "hong-kong",
    ],
  },
];

export const STAYS: readonly Stay[] = [
  { id: "weekend", label: "a long weekend", departDate: "2027-03-12", returnDate: "2027-03-15" },
  { id: "week", label: "a week", departDate: "2027-03-12", returnDate: "2027-03-21" },
];

/** Every search a trip needs. Nobody needs a flight to their own city. */
export function routesFor(pair: Pair): { from: string; to: string }[] {
  const origins = [pair.originA, pair.originB];
  return [...origins, ...pair.destinations].flatMap((to) =>
    origins.filter((from) => from !== to).map((from) => ({ from, to })),
  );
}

export const faresFile = (pair: Pair, stay: Stay) => `src/data/fares/${pair.id}-${stay.id}.json`;
