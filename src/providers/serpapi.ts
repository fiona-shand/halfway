import type { Trip } from "../core/types";
import type { City } from "../data/cities";
import { worthwhileOptions } from "./snapshot";

export type RouteQuery = {
  from: City;
  to: City;
  /** YYYY-MM-DD */
  departDate: string;
  returnDate: string;
};

type Itinerary = { price?: unknown; total_duration?: unknown };

type SerpApiResponse = {
  error?: string;
  best_flights?: Itinerary[];
  other_flights?: Itinerary[];
};

const ONE_STOP_OR_FEWER = "2";
const NO_RESULTS = /hasn't returned any results/i;

export function searchUrl(query: RouteQuery, apiKey: string): URL {
  const url = new URL("https://serpapi.com/search.json");
  url.search = new URLSearchParams({
    engine: "google_flights",
    type: "1", // round trip
    departure_id: query.from.airports.join(","),
    arrival_id: query.to.airports.join(","),
    outbound_date: query.departDate,
    return_date: query.returnDate,
    stops: ONE_STOP_OR_FEWER,
    currency: "USD",
    api_key: apiKey,
  }).toString();
  return url;
}

/**
 * Round-trip searches report only the outbound flight time, so it is doubled.
 * Itineraries without a price or duration are skipped.
 */
export function parseOptions(response: SerpApiResponse): Trip[] {
  if (response.error) {
    if (NO_RESULTS.test(response.error)) return [];
    throw new Error(`SerpApi: ${response.error}`);
  }

  const trips: Trip[] = [];
  for (const { price, total_duration: minutes } of [
    ...(response.best_flights ?? []),
    ...(response.other_flights ?? []),
  ]) {
    if (typeof price !== "number" || price <= 0) continue;
    if (typeof minutes !== "number" || minutes <= 0) continue;
    trips.push({ fareUsd: price, travelHours: Math.round((minutes * 2 * 100) / 60) / 100 });
  }
  return worthwhileOptions(trips);
}

export async function fetchOptions(query: RouteQuery, apiKey: string): Promise<Trip[]> {
  const response = await fetch(searchUrl(query, apiKey), { signal: AbortSignal.timeout(60_000) });
  const body = (await response.json().catch(() => null)) as SerpApiResponse | null;
  if (body?.error) return parseOptions(body);
  if (!response.ok || !body) throw new Error(`SerpApi returned HTTP ${response.status}`);
  return parseOptions(body);
}
