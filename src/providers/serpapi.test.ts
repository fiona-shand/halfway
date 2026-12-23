import { describe, expect, it } from "vitest";
import { getCity } from "../data/cities";
import { parseOptions, searchUrl } from "./serpapi";

describe("searchUrl", () => {
  it("searches every airport in a city and allows one stop", () => {
    const { searchParams } = searchUrl(
      {
        from: getCity("chicago"),
        to: getCity("reykjavik"),
        departDate: "2027-03-12",
        returnDate: "2027-03-15",
      },
      "test-key",
    );
    expect(searchParams.get("departure_id")).toBe("ORD,MDW");
    expect(searchParams.get("arrival_id")).toBe("KEF");
    expect(searchParams.get("return_date")).toBe("2027-03-15");
    expect(searchParams.get("stops")).toBe("2");
  });
});

describe("parseOptions", () => {
  it("doubles the outbound time and reads both result lists", () => {
    expect(
      parseOptions({
        best_flights: [{ price: 500, total_duration: 480 }],
        other_flights: [{ price: 300, total_duration: 890 }],
      }),
    ).toEqual([
      { fareUsd: 300, travelHours: 29.67 },
      { fareUsd: 500, travelHours: 16 },
    ]);
  });

  it("skips itineraries with no price or duration", () => {
    expect(
      parseOptions({
        best_flights: [{ total_duration: 480 }, { price: 200 }, { price: 0, total_duration: 60 }],
      }),
    ).toEqual([]);
  });

  it("treats no results as no flights, but any other error as a failure", () => {
    expect(
      parseOptions({ error: "Google Flights hasn't returned any results for this query." }),
    ).toEqual([]);
    expect(() => parseOptions({ error: "Invalid API key." })).toThrow("Invalid API key");
  });
});
