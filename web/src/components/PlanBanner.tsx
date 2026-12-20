import { hm, t, tone, whatsappUrl, type Plan } from "../lib";

const box = {
  go: "bg-go/10 border-go/40 text-go",
  mid: "bg-mid/10 border-mid/40 text-mid",
  bad: "bg-bad/10 border-bad/40 text-bad",
};

export function WhatsAppButton({ plan, label }: { plan: Plan; label: string }) {
  return (
    <a
      href={whatsappUrl(plan)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block rounded-lg bg-[#25d366] px-3 py-2 font-semibold text-[#06200f]"
    >
      {label}
    </a>
  );
}

export default function PlanBanner({ plan }: { plan: Plan }) {
  const best = plan.grounds.find((g) => g.best_overall);
  const b = best?.best_window;
  if (!best || !b) return null;
  const when = `${t(b.start)}–${hm(b.end)}`;
  const indoors = b.verdict === "Move indoors";
  return (
    <div className={`mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border p-3.5 ${box[tone(b.verdict)]}`}>
      <div className="min-w-0 flex-[1_1_240px] text-lg font-bold leading-snug">
        {indoors ? (
          <>
            🔴 No safe outdoor window in the next 24h — move practice indoors
            <span className="mt-1 block text-[13px] font-normal text-ink/80">
              Least-bad option: {best.name} · {when} · AQI ~{b.avg_aqi}
            </span>
          </>
        ) : (
          <>🏏 Best plan: {best.name} · {when} · AQI ~{b.avg_aqi} · {b.verdict}</>
        )}
      </div>
      <WhatsAppButton plan={plan} label="Send to team" />
    </div>
  );
}
