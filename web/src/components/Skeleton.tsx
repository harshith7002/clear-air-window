export default function Skeleton() {
  const base = "mb-3 animate-pulse rounded-xl border border-line bg-card";
  return (
    <div aria-busy="true" aria-label="Loading forecast">
      <div className={`${base} h-16`} />
      {[0, 1, 2].map((i) => <div key={i} className={`${base} h-[150px]`} />)}
    </div>
  );
}
