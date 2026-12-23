/**
 * Saves real fares for the public demo, one file per trip in src/data/fares.
 *
 *   npm run capture -- --dry-run            count the searches without running them
 *   npm run capture                         capture every trip that has no file yet
 *   npm run capture -- london-singapore     only trips whose name starts with this
 *
 * Needs SERPAPI_API_KEY in .env. To refresh a trip, delete its file first.
 * Progress is saved after every search, so a rerun within a day picks up where
 * a failed one stopped instead of paying for the same searches again.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Trip } from "../src/core/types";
import { getCity } from "../src/data/cities";
import { faresFile, PAIRS, routesFor, STAYS, type Pair, type Stay } from "../src/data/trips";
import { fetchOptions } from "../src/providers/serpapi";
import type { FareSnapshot } from "../src/providers/snapshot";

const PROGRESS = ".cache/capture.json";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

type Route = { from: string; to: string };
type Progress = Record<string, { fetchedAt: string; options: Trip[] }>;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const only = args.find((arg) => !arg.startsWith("--")) ?? "";

const keyFor = (route: Route, stay: Stay) =>
  [route.from, route.to, stay.departDate, stay.returnDate].join("|");

const progress: Progress = existsSync(PROGRESS) ? JSON.parse(readFileSync(PROGRESS, "utf8")) : {};
for (const [key, entry] of Object.entries(progress)) {
  if (Date.now() - Date.parse(entry.fetchedAt) > MAX_AGE_MS) delete progress[key];
}

const trips = PAIRS.flatMap((pair) => STAYS.map((stay) => ({ pair, stay }))).filter(
  ({ pair, stay }) =>
    `${pair.id}-${stay.id}`.startsWith(only) && !existsSync(faresFile(pair, stay)),
);
const pendingFor = (pair: Pair, stay: Stay) =>
  routesFor(pair).filter((route) => !progress[keyFor(route, stay)]);

let total = 0;
for (const { pair, stay } of trips) {
  const count = pendingFor(pair, stay).length;
  total += count;
  console.log(`${pair.id}-${stay.id}: ${count} searches`);
}
console.log(`${total} searches in total`);
if (dryRun || trips.length === 0) process.exit(0);

const apiKey = process.env.SERPAPI_API_KEY;
if (!apiKey) {
  console.error("SERPAPI_API_KEY is not set. Copy .env.example to .env and add your key.");
  process.exit(1);
}

mkdirSync(".cache", { recursive: true });
for (const { pair, stay } of trips) {
  console.log(`\n${pair.id}-${stay.id}`);
  for (const route of pendingFor(pair, stay)) await search(route, stay, apiKey);
  save(pair, stay);
}
console.log("\nCheck two or three fares against Google Flights before committing.");

async function search(route: Route, stay: Stay, key: string) {
  const label = `  ${route.from} -> ${route.to}`;
  try {
    const { departDate, returnDate } = stay;
    const options = await fetchOptions(
      { from: getCity(route.from), to: getCity(route.to), departDate, returnDate },
      key,
    );
    progress[keyFor(route, stay)] = { fetchedAt: new Date().toISOString(), options };
    writeFileSync(PROGRESS, JSON.stringify(progress));
    const cheapest = options[0];
    const found = cheapest ? `$${cheapest.fareUsd}, ${cheapest.travelHours}h round trip` : "none";
    console.log(`${label}: ${found}`);
  } catch (error) {
    console.error(`${label}: ${error instanceof Error ? error.message : error}`);
    console.error("Stopped. Finished searches are saved; run again to continue.");
    process.exit(1);
  }
}

function save(pair: Pair, stay: Stay) {
  const entries = routesFor(pair).map((r) => ({ ...r, ...progress[keyFor(r, stay)]! }));
  const snapshot: FareSnapshot = {
    capturedAt: entries.map((e) => e.fetchedAt).sort()[0]!,
    originA: pair.originA,
    originB: pair.originB,
    departDate: stay.departDate,
    returnDate: stay.returnDate,
    routes: entries.map(({ from, to, options }) => ({ from, to, options })),
  };
  const file = faresFile(pair, stay);
  mkdirSync("src/data/fares", { recursive: true });
  writeFileSync(file, `${JSON.stringify(snapshot, null, 2)}\n`);
  const priced = entries.filter((e) => e.options.length > 0).length;
  console.log(`Saved ${file}: ${priced} of ${entries.length} routes have fares.`);
}
