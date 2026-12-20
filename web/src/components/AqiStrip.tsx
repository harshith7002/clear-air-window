import type { Hourly } from "../lib";

const colour = (a: number | null) =>
  a == null ? "bg-[#4a505c]" : a <= 100 ? "bg-go" : a <= 150 ? "bg-mid" : "bg-bad";

export default function AqiStrip({ hours }: { hours?: Hourly[] }) {
  if (!hours?.length) return null;
  return (
    <div className="mb-3 mt-1 flex items-end gap-[2px]">
      {hours.map((h, i) => {
        const ht = h.aqi == null ? 4 : Math.max(4, Math.round((Math.min(h.aqi, 300) / 300) * 44));
        return (
          <div key={i} className="flex min-w-0 max-w-[10px] flex-1 flex-col" title={`${h.hour} · AQI ${h.aqi ?? "n/a"}`}>
            <div className="flex h-11 w-full items-end">
              <div
                className={`w-full rounded-sm ${colour(h.aqi)} ${h.in_window ? "outline outline-[1.5px] outline-white" : ""}`}
                style={{ height: ht }}
              />
            </div>
            <div className="h-[13px] w-0 whitespace-nowrap text-[10px] leading-[13px] text-muted">
              {i % 6 === 0 ? h.hour : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}
