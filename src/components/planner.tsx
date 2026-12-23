"use client";

import { useMemo, useRef, useState } from "react";
import { explainWinner } from "../core/explain";
import { DEFAULT_OPTIONS, rankCandidates } from "../core/scoring";
import type { Trip } from "../core/types";
import { getCity } from "../data/cities";
import type { SavedTrip } from "../data/load-trips";
import { candidatesFromSnapshot } from "../providers/snapshot";
import type { MapData } from "../map/build-map";
import { BalanceBar } from "./balance-bar";
import { RouteMap } from "./route-map";
import { useReorderAnimation } from "./use-reorder-animation";

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const hours = (n: number) => `${Math.round(n)}h`;
const isHome = (trip: Trip) => trip.fareUsd === 0 && trip.travelHours === 0;

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

const pairName = (trip: SavedTrip) =>
  `${getCity(trip.snapshot.originA).name} and ${getCity(trip.snapshot.originB).name}`;

type Props = { trips: SavedTrip[]; maps: Record<string, MapData> };

export function Planner({ trips, maps }: Props) {
  const [trip, setTrip] = useState(trips[0]!);
  const { snapshot } = trip;
  const map = maps[trip.pairId]!;
  const pairs = trips.filter((t, i) => trips.findIndex((u) => u.pairId === t.pairId) === i);
  const stays = trips.filter((t) => t.pairId === trip.pairId);

  /** Keeps the current length of stay when the new pair has it. */
  function choose(pairId: string, stayId: string) {
    const options = trips.filter((t) => t.pairId === pairId);
    setTrip(options.find((t) => t.stayId === stayId) ?? options[0]!);
    setPicked(null);
  }

  const [fairness, setFairness] = useState(DEFAULT_OPTIONS.fairness);
  const [hourlyValueUsd, setHourlyValueUsd] = useState(DEFAULT_OPTIONS.hourlyValueUsd);
  /** A city chosen from the list. Null means the map follows the winner. */
  const [picked, setPicked] = useState<string | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);

  function pick(id: string) {
    setPicked(id);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapRef.current?.scrollIntoView({
      block: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  const { ranked, unpriced } = useMemo(
    () =>
      rankCandidates(candidatesFromSnapshot(snapshot, hourlyValueUsd), {
        hourlyValueUsd,
        fairness,
      }),
    [snapshot, hourlyValueUsd, fairness],
  );

  const listRef = useReorderAnimation(ranked.map((c) => c.id).join());
  const scale = Math.max(1, ...ranked.flatMap((c) => [c.burdenA, c.burdenB]));
  const nameA = getCity(snapshot.originA).name;
  const nameB = getCity(snapshot.originB).name;
  const winner = ranked[0];
  const shown = ranked.find((c) => c.id === picked) ?? winner;

  return (
    <main>
      <header className="masthead">
        <p className="wordmark">Halfway</p>
        <p>
          {day(snapshot.departDate)} to {day(snapshot.returnDate)}
        </p>
      </header>

      <p className="trip">
        We live in{" "}
        <Choice
          label="Home cities"
          value={trip.pairId}
          options={pairs.map((t) => [t.pairId, pairName(t)])}
          onChange={(id) => choose(id, trip.stayId)}
        />{" "}
        and want to meet for{" "}
        <Choice
          label="Length of stay"
          value={trip.stayId}
          options={stays.map((t) => [t.stayId, t.stayLabel])}
          onChange={(id) => choose(trip.pairId, id)}
        />
        .
      </p>

      <div className="top">
        <section className="answer" aria-live="polite">
          <h1>{winner ? `Meet in ${winner.name}` : "No shared flights found"}</h1>
          <p>
            {explainWinner(ranked) ?? "Neither city has fares to the same place on these dates."}
          </p>
        </section>

        <section className="controls" aria-label="What matters to you">
          <div className="control">
            <label htmlFor="fairness">What matters more?</label>
            <input
              id="fairness"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={fairness}
              aria-valuetext={`${Math.round(fairness * 100)}% towards fairest`}
              onChange={(e) => {
                setFairness(Number(e.target.value));
                setPicked(null);
              }}
            />
            <div className="ends" aria-hidden="true">
              <span>Lowest total</span>
              <span>Fairest split</span>
            </div>
          </div>
          <div className="control">
            <label htmlFor="hourly">
              An hour of travel is worth <output htmlFor="hourly">{usd(hourlyValueUsd)}</output>
            </label>
            <input
              id="hourly"
              type="range"
              min={0}
              max={100}
              step={5}
              value={hourlyValueUsd}
              aria-valuetext={`${usd(hourlyValueUsd)} an hour`}
              onChange={(e) => {
                setHourlyValueUsd(Number(e.target.value));
                setPicked(null);
              }}
            />
            <div className="ends" aria-hidden="true">
              <span>Only fares count</span>
              <span>Time is precious</span>
            </div>
          </div>
        </section>

        {shown && (
          <div className="map" ref={mapRef}>
            <RouteMap
              map={map}
              originA={snapshot.originA}
              originB={snapshot.originB}
              destination={shown.id}
            />
          </div>
        )}
      </div>

      <section aria-label="Destinations, best first">
        <p className="hint">Pick a city to see it on the map.</p>
        <p className="key">
          <span className="swatch solid" /> Fare
          <span className="swatch light" /> Travel time, in dollars
        </p>
        <div className="sides" aria-hidden="true">
          <span className="side-a">From {nameA}</span>
          <span className="side-b">From {nameB}</span>
        </div>
        <ol className="places" ref={listRef}>
          {ranked.map((c) => (
            <li key={c.id} data-id={c.id} className="place">
              <h2>
                <button type="button" aria-pressed={c.id === shown?.id} onClick={() => pick(c.id)}>
                  {c.name}
                </button>
              </h2>
              <TripFigure className="figure-a" from={nameA} trip={c.tripA!} />
              <BalanceBar
                tripA={c.tripA!}
                tripB={c.tripB!}
                hourlyValueUsd={hourlyValueUsd}
                scale={scale}
              />
              <TripFigure className="figure-b" from={nameB} trip={c.tripB!} />
            </li>
          ))}
        </ol>
        {unpriced.length > 0 && (
          <p className="note">
            No fares for both people: {unpriced.map((c) => c.name).join(", ")}.
          </p>
        )}
      </section>

      <footer className="note">
        <p>
          The dates are a fixed example, with round-trip fares saved on {day(snapshot.capturedAt)}.
          Travel time is the outbound flight doubled. Hotels and getting to the airport are not
          included.
        </p>
        <p>
          Made by <a href="https://www.linkedin.com/in/fiona-shand">Fiona Shand</a>.{" "}
          <a href="https://github.com/fiona-shand/halfway">See the code</a>.
        </p>
      </footer>
    </main>
  );
}

type ChoiceProps = {
  label: string;
  value: string;
  options: [id: string, name: string][];
  onChange: (id: string) => void;
};

/** An inline menu, or plain text when there is nothing to choose between. */
function Choice({ label, value, options, onChange }: ChoiceProps) {
  if (options.length < 2) return <strong>{options[0]?.[1]}</strong>;
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([id, name]) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}

function TripFigure({ className, from, trip }: { className: string; from: string; trip: Trip }) {
  return (
    <p className={`figure ${className}`}>
      <span className="visually-hidden">From {from}: </span>
      {isHome(trip) ? (
        "At home"
      ) : (
        <>
          <strong>{usd(trip.fareUsd)}</strong> {hours(trip.travelHours)}
        </>
      )}
    </p>
  );
}
