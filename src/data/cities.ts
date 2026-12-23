export type City = {
  id: string;
  name: string;
  /** Main airport first. All of them are searched. */
  airports: readonly string[];
  /** Coordinates of the main airport, from OurAirports. */
  lat: number;
  lon: number;
};

export const CITIES: readonly City[] = [
  {
    id: "minneapolis",
    name: "Minneapolis",
    airports: ["MSP"],
    lat: 44.8801,
    lon: -93.2217,
  },
  {
    id: "london",
    name: "London",
    airports: ["LHR", "LGW", "STN", "LTN", "LCY"],
    lat: 51.4707,
    lon: -0.4599,
  },
  {
    id: "reykjavik",
    name: "Reykjavik",
    airports: ["KEF"],
    lat: 63.985,
    lon: -22.6056,
  },
  {
    id: "dublin",
    name: "Dublin",
    airports: ["DUB"],
    lat: 53.4287,
    lon: -6.2621,
  },
  {
    id: "edinburgh",
    name: "Edinburgh",
    airports: ["EDI"],
    lat: 55.9501,
    lon: -3.3723,
  },
  {
    id: "boston",
    name: "Boston",
    airports: ["BOS"],
    lat: 42.362,
    lon: -71.0079,
  },
  {
    id: "new-york",
    name: "New York",
    airports: ["JFK", "EWR", "LGA"],
    lat: 40.6394,
    lon: -73.7793,
  },
  {
    id: "montreal",
    name: "Montreal",
    airports: ["YUL"],
    lat: 45.4678,
    lon: -73.7423,
  },
  {
    id: "toronto",
    name: "Toronto",
    airports: ["YYZ"],
    lat: 43.6759,
    lon: -79.6294,
  },
  {
    id: "washington-dc",
    name: "Washington DC",
    airports: ["IAD", "DCA", "BWI"],
    lat: 38.9445,
    lon: -77.4558,
  },
  {
    id: "chicago",
    name: "Chicago",
    airports: ["ORD", "MDW"],
    lat: 41.9786,
    lon: -87.9048,
  },
  {
    id: "miami",
    name: "Miami",
    airports: ["MIA"],
    lat: 25.796,
    lon: -80.2898,
  },
  {
    id: "amsterdam",
    name: "Amsterdam",
    airports: ["AMS"],
    lat: 52.3086,
    lon: 4.7639,
  },
  {
    id: "paris",
    name: "Paris",
    airports: ["CDG", "ORY"],
    lat: 49.009,
    lon: 2.5541,
  },
  {
    id: "lisbon",
    name: "Lisbon",
    airports: ["LIS"],
    lat: 38.7813,
    lon: -9.1359,
  },
  {
    id: "madrid",
    name: "Madrid",
    airports: ["MAD"],
    lat: 40.4934,
    lon: -3.5722,
  },
  {
    id: "barcelona",
    name: "Barcelona",
    airports: ["BCN"],
    lat: 41.2971,
    lon: 2.0785,
  },
  {
    id: "rome",
    name: "Rome",
    airports: ["FCO", "CIA"],
    lat: 41.8045,
    lon: 12.252,
  },
  {
    id: "copenhagen",
    name: "Copenhagen",
    airports: ["CPH"],
    lat: 55.6179,
    lon: 12.656,
  },
  {
    id: "berlin",
    name: "Berlin",
    airports: ["BER"],
    lat: 52.3617,
    lon: 13.5023,
  },
];

export function getCity(id: string): City {
  const city = CITIES.find((c) => c.id === id);
  if (!city) throw new Error(`Unknown city: ${id}`);
  return city;
}
