import { geoDistance, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import landTopology from "world-atlas/land-110m.json";
import { getCity, type City } from "../data/cities";
import type { Pair } from "../data/trips";

export const MAP_SIZE = 520;

export type Point = { x: number; y: number };

/** Ready-to-draw SVG, so the browser needs no map data or projection code. */
export type MapData = {
  land: string;
  cities: Record<string, Point>;
  /** Great-circle paths, keyed by `origin>destination`. */
  routes: Record<string, string>;
};

const position = (city: City): [number, number] => [city.lon, city.lat];

/** How much of the view the furthest city may reach. Smaller zooms out. */
const REACH = 1 / 1.5;

/**
 * A view of the globe from above the midpoint between the two origins, zoomed
 * to fit every destination. Runs at build time.
 */
export function buildMap({ originA, originB, destinations }: Pair): MapData {
  const a = position(getCity(originA));
  const b = position(getCity(originB));
  const centre = geoInterpolate(a, b)(0.5);
  const cityList = [originA, originB, ...destinations].map(getCity);

  const furthest = Math.max(...cityList.map((c) => geoDistance(centre, position(c))));
  const horizon = Math.min(furthest / REACH, Math.PI / 2);

  const projection = geoOrthographic()
    .rotate([-centre[0], -centre[1]])
    .translate([MAP_SIZE / 2, MAP_SIZE / 2])
    .scale(MAP_SIZE / 2 / Math.sin(horizon))
    .clipAngle((horizon * 180) / Math.PI)
    .precision(0.3);
  const path = geoPath(projection).digits(1);

  const topology = landTopology as unknown as Topology<{ land: GeometryCollection }>;
  const cities: MapData["cities"] = {};
  const routes: MapData["routes"] = {};

  for (const city of cityList) {
    const to = position(city);
    const point = projection(to);
    if (!point || furthest >= Math.PI / 2) {
      throw new Error(`${originA} and ${originB} need more than half the globe`);
    }
    cities[city.id] = { x: Math.round(point[0] * 10) / 10, y: Math.round(point[1] * 10) / 10 };

    for (const [id, from] of [
      [originA, a],
      [originB, b],
    ] as const) {
      if (id === city.id) continue;
      routes[`${id}>${city.id}`] = path({ type: "LineString", coordinates: [from, to] }) ?? "";
    }
  }

  return { land: path(feature(topology, topology.objects.land)) ?? "", cities, routes };
}
