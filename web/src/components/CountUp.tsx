import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const DURATION = 900;

export default function CountUp({ to }: { to: number }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) { setV(to); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // always land on the real value, even if frames are throttled
    const done = setTimeout(() => setV(to), DURATION + 150);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); };
  }, [to, reduce]);
  return <span className="tabular-nums">{v}</span>;
}
