# Halfway

Finds the fairest place for two people in different cities to meet.

**Live:** https://fiona-shand.github.io/halfway/

![Halfway ranking destinations for Minneapolis and London](docs/screenshot.png)

Move one slider between the lowest total and the fairest split, and another to say what an hour of travel is worth to you. The ranking, the reason for the top pick and the map update as you go.

**Status:** working demo on saved Minneapolis and London fares. Still to come: choosing your own cities. See [SPEC.md](SPEC.md) for the plan.

## How it ranks

Each person's trip becomes one number, their *burden*: the fare plus the value of their travel time. Destinations are ranked by the lowest

    burdenA + burdenB + fairness * |burdenA - burdenB|

At `fairness = 0` the lowest combined burden wins. At `fairness = 1` the winner is the best option for whoever has it worse.

## Development

Needs Node 22+.

```bash
npm install
npm run dev
npm test
npm run typecheck
```

### Capturing demo fares

The public demo reads saved fares, so visitors never use up an API quota. To save a new set, copy `.env.example` to `.env`, add a [SerpApi](https://serpapi.com) key, then:

```bash
npm run capture -- --dry-run   # lists the searches
npm run capture                # runs them
```

A full run is 38 searches.

## Known limits

- Travel time is the outbound flight doubled, because round-trip searches only report the outbound leg.
- Hotels and getting to the airport are not counted, which flatters expensive cities.

## Data

Airport coordinates come from [OurAirports](https://ourairports.com/data/). Map outlines come from [Natural Earth](https://www.naturalearthdata.com) via [world-atlas](https://github.com/topojson/world-atlas).
