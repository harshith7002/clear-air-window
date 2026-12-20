import { MAX, type GroundInput } from "../lib";

interface Props {
  rows: GroundInput[];
  setRows: (r: GroundInput[]) => void;
  onPreset: (k: "delhi" | "srm") => void;
  onRun: () => void;
}

const input = "w-full min-w-0 rounded-lg border border-white/10 bg-black/30 p-2 text-ink outline-none transition focus:border-accent/60";
const btn = "rounded-lg border border-white/10 bg-white/5 px-3 py-2 transition hover:bg-white/10";

export default function GroundEditor({ rows, setRows, onPreset, onRun }: Props) {
  const update = (i: number, k: keyof GroundInput, v: string) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const add = (r: GroundInput = { name: "", lat: "", lon: "" }) => {
    if (rows.length >= MAX) return alert("Up to 5 grounds");
    setRows([...rows, r]);
  };
  const addMine = () => {
    if (!navigator.geolocation) return alert("Geolocation not available");
    navigator.geolocation.getCurrentPosition(
      (p) => add({ name: "My location", lat: p.coords.latitude.toFixed(4), lon: p.coords.longitude.toFixed(4) }),
      (e) => alert("Could not get location: " + e.message),
      { timeout: 10000 },
    );
  };

  return (
    <div className="glass mb-3 rounded-2xl p-3.5">
      {rows.map((r, i) => (
        <div key={i} className="mb-1.5 grid grid-cols-[1fr_70px_70px_28px] gap-1.5 sm:grid-cols-[1fr_90px_90px_32px]">
          <input className={input} placeholder="Ground name" value={r.name} onChange={(e) => update(i, "name", e.target.value)} />
          <input className={input} placeholder="Lat" inputMode="decimal" value={r.lat} onChange={(e) => update(i, "lat", e.target.value)} />
          <input className={input} placeholder="Lon" inputMode="decimal" value={r.lon} onChange={(e) => update(i, "lon", e.target.value)} />
          <button className="text-muted" title="Remove" onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button className={btn} onClick={() => add()}>+ Ground</button>
        <button className={btn} onClick={addMine}>Add my location</button>
        <button className={btn} onClick={() => onPreset("delhi")}>Delhi preset</button>
        <button className={btn} onClick={() => onPreset("srm")}>SRM KTR preset</button>
        <button className="rounded-lg bg-accent px-3 py-2 font-semibold text-[#06121f] shadow-[0_6px_20px_-6px_rgba(90,169,255,.6)] transition hover:brightness-110" onClick={onRun}>Find clear window</button>
      </div>
    </div>
  );
}
