import { getCity } from "../data/cities";
import { MAP_SIZE, type MapData, type Point } from "../map/build-map";

type Props = { map: MapData; originA: string; originB: string; destination: string };

const CENTRE = MAP_SIZE / 2;

export function RouteMap({ map, originA, originB, destination }: Props) {
  const at = (id: string) => map.cities[id]!;
  const name = (id: string) => getCity(id).name;
  const target = at(destination);
  const origins = [
    { id: originA, side: "a" },
    { id: originB, side: "b" },
  ].filter((o) => o.id !== destination);

  // Put the destination's label on its far side from the nearest origin, and
  // that origin's label on the other side, so neighbouring cities don't collide.
  const distance = (p: Point) => Math.hypot(p.x - target.x, p.y - target.y);
  const nearest = origins.reduce((n, o) => (distance(at(o.id)) < distance(at(n.id)) ? o : n));
  const targetAbove = target.y < at(nearest.id).y;

  return (
    <svg
      viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
      role="img"
      aria-label={`Map of the routes from ${origins.map((o) => name(o.id)).join(" and ")} to ${name(destination)}`}
    >
      <circle className="sea" cx={CENTRE} cy={CENTRE} r={CENTRE} />
      <path className="land" d={map.land} />
      {Object.entries(map.cities).map(([id, p]) => (
        <circle key={id} className="city" cx={p.x} cy={p.y} r={2.5} />
      ))}
      {origins.map((o) => (
        <path
          key={`${o.id}>${destination}`}
          className={`route route-${o.side}`}
          d={map.routes[`${o.id}>${destination}`]}
          pathLength={1}
        />
      ))}
      {origins.map((o) => (
        <Place
          key={o.id}
          className={`origin-${o.side}`}
          name={name(o.id)}
          point={at(o.id)}
          above={!targetAbove}
        />
      ))}
      <Place className="target" name={name(destination)} point={target} above={targetAbove} />
    </svg>
  );
}

function Place(props: { className: string; name: string; point: Point; above: boolean }) {
  const { className, name, point, above } = props;
  return (
    <g className={className}>
      <circle cx={point.x} cy={point.y} r={6} />
      <text x={point.x} y={point.y + (above ? -14 : 27)} textAnchor="middle">
        {name}
      </text>
    </g>
  );
}
