import type { Hourly } from "../lib";

const colour = (a: number | null) =>
  a == null ? "bg-white/15" : a <= 100 ? "bg-go" : a <= 150 ? "bg-mid" : "bg-bad";

const H = 52; // px, bar area height

export default function AqiStrip({ hours }: { hours?: Hourly[] }) {
  if (!hours?.length) return null;
  const vals = hours.map((h) => h.aqi).filter((v): v is number => v != null);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  // Height shows the shape of the day (relative to its own min/max); colour shows the absolute AQI band.
  const height = (a: number | null) => {
    if (a == null) return 4;
    const r = hi === lo ? 0.6 : (a - lo) / (hi - lo);
    return Math.round(H * (0.3 + 0.7 * r));
  };

  return (
    <div className="mb-3 mt-2">
      <div className="flex items-end gap-[3px] rounded-lg bg-black/20 px-2 pb-1.5 pt-2" style={{ height: H + 14 }}>
        {hours.map((h, i) => (
          <div
            key={i}
            className={`relative flex h-full min-w-0 flex-1 items-end rounded-[3px] ${h.in_window ? "bg-white/12 ring-1 ring-white/50" : ""}`}
            title={`${h.hour} · AQI ${h.aqi ?? "n/a"}${h.in_window ? " · best window" : ""}`}
          >
            <div
              className={`bar-in w-full rounded-t-[3px] ${colour(h.aqi)} ${h.in_window ? "opacity-100" : "opacity-80"}`}
              style={{ height: height(h.aqi), animationDelay: `${150 + i * 15}ms` }}
            />
            {i === 0 && <span className="absolute -top-0.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-white" />}
          </div>
        ))}
      </div>
      <div className="mt-1 flex px-2 text-[10px] text-muted">
        {hours.map((h, i) => (
          <div key={i} className="min-w-0 flex-1 overflow-visible whitespace-nowrap">
            {i === 0 ? "Now" : i % 6 === 0 ? h.hour : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
