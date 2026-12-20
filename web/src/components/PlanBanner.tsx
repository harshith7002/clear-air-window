import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Send } from "lucide-react";
import { hm, t, tone, whatsappUrl, type Plan } from "../lib";
import CountUp from "./CountUp";

const box = {
  go: "border-go/35 text-go glow-go",
  mid: "border-mid/35 text-mid glow-mid",
  bad: "border-bad/35 text-bad glow-bad",
};
const tint = {
  go: "bg-[linear-gradient(135deg,rgba(62,207,142,.16),rgba(62,207,142,.04))]",
  mid: "bg-[linear-gradient(135deg,rgba(242,184,75,.16),rgba(242,184,75,.04))]",
  bad: "bg-[linear-gradient(135deg,rgba(239,91,91,.16),rgba(239,91,91,.04))]",
};

export function WhatsAppButton({ plan, label }: { plan: Plan; label: string }) {
  return (
    <a
      href={whatsappUrl(plan)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#25d366] px-3.5 py-2 font-semibold text-[#06200f] shadow-[0_6px_20px_-6px_rgba(37,211,102,.6)] transition hover:brightness-110 active:scale-[.98]"
    >
      <Send size={15} />{label}
    </a>
  );
}

export default function PlanBanner({ plan }: { plan: Plan }) {
  const best = plan.grounds.find((g) => g.best_overall);
  const b = best?.best_window;
  if (!best || !b) return null;
  const when = `${t(b.start)}–${hm(b.end)}`;
  const tn = tone(b.verdict);
  const indoors = b.verdict === "Move indoors";
  const Icon = tn === "go" ? CheckCircle : AlertTriangle;
  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={`glass mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${box[tn]} ${tint[tn]}`}
    >
      <div className="flex min-w-0 flex-[1_1_240px] gap-2.5">
        <Icon size={22} className="mt-0.5 shrink-0" />
        <div className="min-w-0 text-lg font-bold leading-snug tracking-tight">
          {indoors ? (
            <>
              🔴 No safe outdoor window in the next 24h — move practice indoors
              <span className="mt-1 block text-[13px] font-normal text-ink/80">
                Least-bad option: {best.name} · {when} · AQI ~<CountUp to={b.avg_aqi} />
              </span>
            </>
          ) : (
            <>🏏 Best plan: {best.name} · {when} · AQI ~<CountUp to={b.avg_aqi} /> · {b.verdict}</>
          )}
        </div>
      </div>
      <WhatsAppButton plan={plan} label="Send to team" />
    </motion.div>
  );
}
