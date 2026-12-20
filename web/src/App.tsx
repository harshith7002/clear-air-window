import { MotionConfig, motion } from "framer-motion";
import { Wind } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPlan, PRESETS, t, type GroundInput, type Plan } from "./lib";
import GroundEditor from "./components/GroundEditor";
import PlanBanner, { WhatsAppButton } from "./components/PlanBanner";
import GroundCard from "./components/GroundCard";
import Skeleton from "./components/Skeleton";

const toRows = (k: "delhi" | "srm"): GroundInput[] =>
  PRESETS[k].map(([name, lat, lon]) => ({ name, lat: String(lat), lon: String(lon) }));

export default function App() {
  const [rows, setRows] = useState<GroundInput[]>(() => toRows("delhi"));
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  const run = useCallback(async (grounds: GroundInput[]) => {
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    try {
      const p = await fetchPlan(grounds);
      if (id === reqId.current) setPlan(p);
    } catch (e) {
      if (id === reqId.current) { setPlan(null); setError((e as Error).message); }
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, []);

  useEffect(() => { run(toRows("delhi")); }, [run]);

  const onPreset = (k: "delhi" | "srm") => { const r = toRows(k); setRows(r); run(r); };

  return (
    <MotionConfig reducedMotion="user">
    <div className="bg-anim" aria-hidden="true" />
    <main className="mx-auto max-w-[760px] px-4 pb-12 pt-6 text-[15px] leading-normal text-ink">
      <h1 className="mb-1.5 flex items-center gap-2 text-[26px] font-extrabold tracking-tight">
        <span className="grid size-9 place-items-center rounded-xl bg-accent/15 text-accent"><Wind size={20} /></span>
        <span className="bg-gradient-to-r from-white to-[#b9c6da] bg-clip-text text-transparent">Clear Air Window</span>
      </h1>
      <p className="mb-5 text-muted">
        Smog-aware practice planner for campus cricket captains. Finds the cleanest 2-hour slot (6 AM – 9 PM) in the next 24 hours for each ground.
      </p>
      <p className="-mt-3 mb-5 text-[13px] text-muted">
        How it works: scores every 2-hour daylight window from the hourly AQI forecast and picks the cleanest ground.
      </p>

      <GroundEditor rows={rows} setRows={setRows} onPreset={onPreset} onRun={() => run(rows)} />

      {loading ? (
        <Skeleton />
      ) : error ? (
        <p className="text-bad">Failed: {error}</p>
      ) : plan ? (
        <>
          <PlanBanner plan={plan} />
          <p className="mb-3 text-[13px] text-muted">Fetched at {t(plan.fetched_at)} IST · Source: {plan.source}</p>
          <motion.div key={plan.fetched_at + plan.grounds.length} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}>
            {plan.grounds.map((g, i) => <GroundCard key={`${g.name}-${i}`} g={g} />)}
          </motion.div>
          <div className="mt-2.5"><WhatsAppButton plan={plan} label="Send to team on WhatsApp" /></div>
          <p className="mt-3 text-[13px] text-muted">
            US AQI ≤100 Go · ≤150 Light drills only · &gt;150 Move indoors. Modelled forecast, not a station reading.
          </p>
        </>
      ) : null}
    </main>
    </MotionConfig>
  );
}
