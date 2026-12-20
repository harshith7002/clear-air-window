import { badge, hm, t, tone, type Ground } from "../lib";
import AqiStrip from "./AqiStrip";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg bg-bg p-2">
      <span className="text-xs text-muted">{label}</span>
      <b className="block text-lg">{value}</b>
      {sub && <span className="text-xs text-muted">{sub}</span>}
    </div>
  );
}

export default function GroundCard({ g }: { g: Ground }) {
  if (g.error)
    return (
      <div className="mb-3 rounded-xl border border-line bg-card p-3.5">
        <h2 className="mb-1.5 text-[17px] font-bold">{g.name}</h2>
        <p className="text-bad">{g.error}</p>
      </div>
    );
  const b = g.best_window, w = g.worst_hour, c = g.current;
  return (
    <div className="mb-3 rounded-xl border border-line bg-card p-3.5">
      <h2 className="mb-1.5 flex flex-wrap items-center gap-2 text-[17px] font-bold">
        {g.name}
        {b && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badge[tone(b.verdict)]}`}>{b.verdict}</span>}
        {g.best_overall && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">★ Best ground</span>}
      </h2>
      <AqiStrip hours={g.hourly} />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Stat
          label="Cleanest 2h window"
          value={b ? `${t(b.start)}–${hm(b.end)}` : "—"}
          sub={b ? `avg AQI ${b.avg_aqi} · PM2.5 ${b.avg_pm2_5}` : "no daytime slot"}
        />
        <Stat label="Worst hour (avoid)" value={w ? t(w.time) : "—"} sub={w ? `AQI ${w.aqi}` : ""} />
        <Stat label="Now" value={c ? `AQI ${c.aqi}` : "—"} sub={c?.verdict} />
      </div>
    </div>
  );
}
