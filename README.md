# Halfway

Finds the fairest place for two people in different cities to meet.

**Status:** early. The scoring logic is done and tested; there is no UI or live fare data yet. See [SPEC.md](SPEC.md) for the plan.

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
