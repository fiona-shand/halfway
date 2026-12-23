# Halfway: v1 spec

Two people in different cities want to meet. Halfway ranks where they should go, and shows what each person pays in money and time.

**v1 is done when** a stranger can open the live link, pick a pair of cities and a length of stay, move one slider from "cheapest" to "fairest", and understand why the top result won.

## Scope

**In**
- Three example city pairs, a long weekend or a week, up to 20 destinations each
- Ranked list, plus a map with both routes drawn to the selected destination
- A cheapest-to-fairest slider and a "what is an hour of travel worth to you?" control
- The two "one of you just visits the other" options, as a baseline
- A saved demo dataset, so the public site works with no API key

**Out**
- Searching any two cities: it needs a server and a paid fare quota
- Logins, calendars, PTO, trip history, booking, more than two people
- Natural-language search (this is v1.1, see the end)

## Scoring

Convert each person's trip to a single dollar figure, their *burden*:

    burden = round-trip fare + (hourly value x round-trip travel hours)

Then, for burdens `a` and `b`, rank by the lowest:

    score = a + b + fairness x |a - b|        fairness is 0 to 1

- **fairness = 0** gives the lowest combined burden.
- **fairness = 1** equals `2 x max(a, b)`, so it minimises the burden of whoever has it worse.
- **Never go above 1.** Beyond that, making the better-off person's trip *worse* improves the score. With fairness 1.5, burdens of 200 and 500 score better (1150) than 100 and 500 (1200).

Defaults: $25 per hour, fairness 0.5. Both are judgement calls, so expose them in the UI.

### Worked example (invented fares, $25 per hour)

| Destination | Burden A | Burden B | Score at 0 | Score at 0.5 | Score at 1 |
|---|---|---|---|---|---|
| A stays, B visits | 0 | 1087.50 | **1087.50** | 1631.25 | 2175 |
| B stays, A visits | 1125 | 0 | 1125 | 1687.50 | 2250 |
| Reykjavik | 792.50 | 352.50 | 1145 | **1365** | **1585** |
| New York | 390 | 825 | 1215 | 1432.50 | 1650 |
| Boston | 422.50 | 820 | 1242.50 | 1441.25 | 1640 |
| Lisbon | 1170 | 267.50 | 1437.50 | 1888.75 | 2340 |

Moving the slider changes the winner, and swaps New York and Boston. Use this table as a test fixture.

### Tests to write first

1. Reproduces the table above.
2. Swapping the two people never changes a score.
3. Raising either person's fare or hours never improves a score.
4. At fairness 1, score equals `2 x max(a, b)`.
5. A destination missing either fare is listed as unpriced and never ranked.

## Data flow

1. **Shortlist, no network.** Estimate each route from great-circle distance and keep the best candidates.
2. **Price the shortlist.** One round-trip search per person per destination.
3. **Re-rank on real fares.** The final order must use the fetched prices and durations.

**Search budget:** 20 destinations x 2 people = 40 searches. A 250-search month is about 6 uncached runs, so:
- The public demo reads only the saved dataset, labelled with the date it was captured.
- Live search runs locally with your own key. Never let anonymous visitors spend it.
- The cache key is origin + destination + depart date + **return date** + stops + currency.

**Fare rules**
- Allow up to one stop. Nonstop-only leaves too few shared destinations for most city pairs.
- Google Flights results give the outbound duration first. v1 doubles it for the round trip and says so in the UI.
- Never show an estimate as a real fare.

## Structure

    src/core/       scoring, distance, types (pure, no framework imports)
    src/providers/  FareProvider interface: demo, serpapi
    src/data/       airports, cities, demo fares
    src/app/        Next.js UI
    docs/           decisions.md: why this formula, why no database

## Build order

1. `src/core` with the five tests
2. Demo provider and dataset
3. Ranked list and slider
4. Map
5. SerpApi provider and local cache
6. README: live link, short GIF, the formula, known limits
7. CI running lint, types and tests on each push

Commit at each step.

## v1.1: the AI part

Turn "somewhere warm in March, under $600 each" into a validated filter object (Zod), then show those filters as editable chips. The model never ranks or quotes fares. Add about 25 example queries with expected filters as a small eval set.

## Known limits to state in the README

- Travel time excludes getting to and from the airport.
- Hotel cost is excluded, which flatters expensive cities and undersells visiting each other.
- $25 per hour is a preference, not a fact.
