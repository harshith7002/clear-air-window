export type Verdict = "Go" | "Light drills only" | "Move indoors" | "No data";

export interface Hourly { hour: string; aqi: number | null; in_window: boolean }
export interface Ground {
  name: string;
  lat: number;
  lon: number;
  error?: string;
  current?: { time: string; aqi: number; pm2_5: number; verdict: Verdict } | null;
  best_window?: { start: string; end: string; avg_aqi: number; avg_pm2_5: number; verdict: Verdict } | null;
  worst_hour?: { time: string; aqi: number; pm2_5: number } | null;
  hourly?: Hourly[];
  best_overall?: boolean;
}
export interface Plan {
  fetched_at: string;
  timezone: string;
  source: string;
  best_ground: string | null;
  grounds: Ground[];
}
export interface GroundInput { name: string; lat: string; lon: string }

export const API_URL = import.meta.env.VITE_API_URL as string;
export const MAX = 5;

export const PRESETS: Record<"delhi" | "srm", [string, number, number][]> = {
  delhi: [["Arun Jaitley Stadium", 28.6379, 77.2432], ["JNU Ground", 28.5402, 77.1662], ["DU North Campus", 28.6889, 77.2094]],
  srm: [["SRM KTR Main Ground", 12.823, 80.0444], ["SRM Tech Park side", 12.8249, 80.045]],
};

export const t = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", minute: "2-digit" });
export const hm = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

export type Tone = "go" | "mid" | "bad";
export const tone = (v?: Verdict): Tone => (v === "Go" ? "go" : v === "Light drills only" ? "mid" : "bad");

export const badge: Record<Tone, string> = {
  go: "bg-go/15 text-go",
  mid: "bg-mid/15 text-mid",
  bad: "bg-bad/15 text-bad",
};

export async function fetchPlan(grounds: GroundInput[]): Promise<Plan> {
  const gs = grounds
    .map((g) => [g.name.replace(/[,;]/g, " ").trim() || "Ground", parseFloat(g.lat), parseFloat(g.lon)] as const)
    .filter((g) => Number.isFinite(g[1]) && Number.isFinite(g[2]));
  if (!gs.length) throw new Error("Add at least one ground with lat/lon.");
  const q = encodeURIComponent(gs.map((g) => g.join(",")).join(";"));
  const r = await fetch(`${API_URL}?g=${q}`);
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || String(r.status));
  return j as Plan;
}

export function whatsappUrl(p: Plan): string {
  const best = p.grounds.find((g) => g.best_overall);
  let m = "🏏 Practice plan (Clear Air Window)\n";
  if (best?.best_window) {
    const b = best.best_window;
    m += `Best: ${best.name}, ${t(b.start)}–${hm(b.end)} (AQI ~${b.avg_aqi}) → ${b.verdict}\n`;
  }
  for (const g of p.grounds)
    if (g.worst_hour && g.best_window)
      m += `• ${g.name}: best ${t(g.best_window.start)} (AQI ${g.best_window.avg_aqi}), avoid ${t(g.worst_hour.time)} (AQI ${g.worst_hour.aqi})\n`;
  m += `Forecast fetched ${t(p.fetched_at)} IST (Open-Meteo model).`;
  return "https://wa.me/?text=" + encodeURIComponent(m);
}
