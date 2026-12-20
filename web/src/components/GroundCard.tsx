import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Clock, MapPin, Wind } from "lucide-react";
import type { ReactNode } from "react";
import { badge, hm, t, tone, type Ground } from "../lib";
import AqiStrip from "./AqiStrip";
import CountUp from "./CountUp";

function Stat({ icon, label, value, sub }: { icon: ReactNode; label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-black/25 p-2.5">
      <span className="flex items-center gap-1.5 text-xs text-muted">{icon}{label}</span>
      <b className="mt-0.5 block text-[17px] font-semibold tracking-tight">{value}</b>
      {sub && <span className="text-xs text-muted">{sub}</span>}
    </div>
  );
}

export const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

export default function GroundCard({ g }: { g: Ground }) {
  if (g.error)
    return (
      <motion.div variants={cardVariants} className="glass mb-3 rounded-2xl p-3.5">
        <h2 className="mb-1.5 flex items-center gap-1.5 text-[17px] font-bold"><MapPin size={16} />{g.name}</h2>
        <p className="text-bad">{g.error}</p>
      </motion.div>
    );
  const b = g.best_window, w = g.worst_hour, c = g.current;
  const tn = tone(b?.verdict);
  const VIcon = tn === "go" ? CheckCircle : AlertTriangle;
  return (
    <motion.div variants={cardVariants} className={`glass glow-${tn} mb-3 rounded-2xl p-3.5`}>
      <h2 className="mb-1.5 flex flex-wrap items-center gap-2 text-[17px] font-bold tracking-tight">
        <span className="flex min-w-0 items-center gap-1.5"><MapPin size={16} className="shrink-0 text-muted" />{g.name}</span>
        {b && (
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${badge[tn]}`}>
            <VIcon size={12} />{b.verdict}
          </span>
        )}
        {g.best_overall && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold text-accent">★ Best ground</span>}
      </h2>
      <AqiStrip hours={g.hourly} />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Stat
          icon={<Clock size={12} />}
          label="Cleanest 2h window"
          value={b ? `${t(b.start)}–${hm(b.end)}` : "—"}
          sub={b ? `avg AQI ${b.avg_aqi} · PM2.5 ${b.avg_pm2_5}` : "no daytime slot"}
        />
        <Stat icon={<AlertTriangle size={12} />} label="Worst hour (avoid)" value={w ? t(w.time) : "—"} sub={w ? `AQI ${w.aqi}` : ""} />
        <Stat icon={<Wind size={12} />} label="Now" value={c ? <>AQI <CountUp to={c.aqi} /></> : "—"} sub={c?.verdict} />
      </div>
    </motion.div>
  );
}
