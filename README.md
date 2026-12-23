# Halfway

Finds the fairest place for two people in different cities to meet.

**Live:** https://fiona-shand.github.io/halfway/

![Halfway ranking destinations for Minneapolis and London](docs/screenshot.png)

Move one slider between the lowest total and the fairest split, and another to say what an hour of travel is worth to you. The ranking, the reason for the top pick and the map update as you go.

**Status:** working demo on saved fares for a few example trips. See [SPEC.md](SPEC.md) for the plan.

## How it ranks

Each person's trip becomes one number, their *burden*: the fare plus the value of their travel time. Destinations are ranked by the lowest

    burdenA + burdenB + fairness * |burdenA - burdenB|

At `fairness = 0` the lowest combined burden wins. At `fairness = 1` the winner is the best option for whoever has it worse.

## How I built this

The main choices, and why:

- **Fairness is a slider, not a rule.** Cheapest and fairest are often different cities, so the person choosing sets the balance.
- **It stops at 1 on purpose.** Beyond that, making one person's trip worse would improve the score. The [spec](SPEC.md) shows the sums.
- **The demo uses saved fares.** It costs nothing to run and needs no key, but it only covers the example trips.

The spec sets the scope and scoring, with a worked example to test against. Built with AI coding tools.

## Development

Needs Node 22+.

```bash
npm install
npm run dev
npm test
npm run typecheck
```

### Capturing demo fares

The public demo reads saved fares, so visitors never use up an API quota. Trips are listed in `src/data/trips.ts`. To save any that are missing, copy `.env.example` to `.env`, add a [SerpApi](https://serpapi.com) key, then:

```bash
npm run capture -- --dry-run   # counts the searches
npm run capture                # runs them
```

Each destination takes two searches. To refresh a trip, delete its file in `src/data/fares` first.

## Known limits

- Travel time is the outbound flight doubled, because round-trip searches only report the outbound leg.
- Hotels and getting to the airport are not counted, which flatters expensive cities.

## Data

Airport coordinates come from [OurAirports](https://ourairports.com/data/). Map outlines come from [Natural Earth](https://www.naturalearthdata.com) via [world-atlas](https://github.com/topojson/world-atlas).

## License

[MIT](LICENSE)
