# Halfway

Finds the fairest place for two people in different cities to meet.

**Status:** early. Scoring and fare capture are written and tested; the demo fares and the UI are still to come. See [SPEC.md](SPEC.md) for the plan.

## How it ranks

Each person's trip becomes one number, their *burden*: the fare plus the value of their travel time. Destinations are ranked by the lowest

    burdenA + burdenB + fairness * |burdenA - burdenB|

At `fairness = 0` the lowest combined burden wins. At `fairness = 1` the winner is the best option for whoever has it worse.

## Development

Needs Node 22+.

```bash
npm install
npm test
npm run typecheck
```

### Capturing demo fares

The public demo will read saved fares, so visitors never use up an API quota. To save a new set, copy `.env.example` to `.env`, add a [SerpApi](https://serpapi.com) key, then:

```bash
npm run capture -- --dry-run   # lists the searches
npm run capture                # runs them
```

A full run is 38 searches.

## Data

Airport coordinates come from [OurAirports](https://ourairports.com/data/).
