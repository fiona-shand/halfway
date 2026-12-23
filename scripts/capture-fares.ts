/**
 * Saves real fares for the public demo to src/data/demo-fares.json.
 *
 *   npm run capture -- --dry-run   list the searches without running them
 *   npm run capture                run them (needs SERPAPI_API_KEY in .env)
 *
 * Progress is saved after every search, so a rerun within a day picks up where
 * a failed one stopped instead of paying for the same searches again.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Trip } from "../src/core/types";
import { CITIES, getCity } from "../src/data/cities";
import { fetchOptions } from "../src/providers/serpapi";
import type { FareSnapshot } from "../src/providers/snapshot";

const TRIP = {
  originA: "minneapolis",
  originB: "london",
  departDate: "2027-03-12",
  returnDate: "2027-03-15",
};
const OUTPUT = "src/data/demo-fares.json";
const PROGRESS = ".cache/capture.json";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

type Progress = Record<string, { fetchedAt: string; options: Trip[] }>;

const routes = CITIES.flatMap((to) =>
  [TRIP.originA, TRIP.originB].filter((from) => from !== to.id).map((from) => ({ from, to: to.id })),
);
const keyFor = (r: { from: string; to: string }) =>
  [r.from, r.to, TRIP.departDate, TRIP.returnDate].join("|");

const progress: Progress = existsSync(PROGRESS) ? JSON.parse(readFileSync(PROGRESS, "utf8")) : {};
for (const [key, entry] of Object.entries(progress)) {
  if (Date.now() - Date.parse(entry.fetchedAt) > MAX_AGE_MS) delete progress[key];
}
const pending = routes.filter((r) => !progress[keyFor(r)]);

console.log(`${TRIP.departDate} to ${TRIP.returnDate}: ${pending.length} searches to run`);

if (process.argv.includes("--dry-run")) {
  for (const r of pending) console.log(`  ${r.from} -> ${r.to}`);
  process.exit(0);
}

const apiKey = process.env.SERPAPI_API_KEY;
if (!apiKey) {
  console.error("SERPAPI_API_KEY is not set. Copy .env.example to .env and add your key.");
  process.exit(1);
}

mkdirSync(".cache", { recursive: true });
for (const route of pending) {
  try {
    const options = await fetchOptions(
      { ...TRIP, from: getCity(route.from), to: getCity(route.to) },
      apiKey,
    );
    progress[keyFor(route)] = { fetchedAt: new Date().toISOString(), options };
    writeFileSync(PROGRESS, JSON.stringify(progress));
    const cheapest = options[0];
    const found = cheapest ? `$${cheapest.fareUsd}, ${cheapest.travelHours}h round trip` : "none";
    console.log(`  ${route.from} -> ${route.to}: ${found}`);
  } catch (error) {
    console.error(`  ${route.from} -> ${route.to}: ${error instanceof Error ? error.message : error}`);
    console.error("Stopped. Finished searches are saved; run again to continue.");
    process.exit(1);
  }
}

const entries = routes.map((r) => ({ ...r, ...progress[keyFor(r)]! }));
const snapshot: FareSnapshot = {
  capturedAt: entries.map((e) => e.fetchedAt).sort()[0]!,
  ...TRIP,
  routes: entries.map(({ from, to, options }) => ({ from, to, options })),
};
writeFileSync(OUTPUT, `${JSON.stringify(snapshot, null, 2)}\n`);

const priced = entries.filter((e) => e.options.length > 0).length;
console.log(`Saved ${OUTPUT}: ${priced} of ${entries.length} routes have fares.`);
console.log("Check two or three against Google Flights before committing.");
