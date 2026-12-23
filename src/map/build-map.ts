import { geoDistance, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import landTopology from "world-atlas/land-110m.json";
import { CITIES, getCity, type City } from "../data/cities";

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

/** A globe facing the midpoint between the two origins. Runs at build time. */
export function buildMap(originA: string, originB: string): MapData {
  const a = position(getCity(originA));
  const b = position(getCity(originB));
  const [lon, lat] = geoInterpolate(a, b)(0.5);

  const projection = geoOrthographic()
    .rotate([-lon, -lat])
    .translate([MAP_SIZE / 2, MAP_SIZE / 2])
    .scale(MAP_SIZE / 2)
    .clipAngle(90)
    .precision(0.3);
  const path = geoPath(projection).digits(1);

  const topology = landTopology as unknown as Topology<{ land: GeometryCollection }>;
  const cities: MapData["cities"] = {};
  const routes: MapData["routes"] = {};

  for (const city of CITIES) {
    const to = position(city);
    const point = projection(to);
    if (!point || geoDistance([lon, lat], to) >= Math.PI / 2) {
      throw new Error(`${city.name} is on the far side of the globe`);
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
