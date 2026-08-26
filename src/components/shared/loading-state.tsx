export function LoadingState({ rows = 5 }: { rows?: number }) {
  return (
    <div className="w-full flex flex-col gap-3 p-4 rounded-2xl border border-madeira/40 bg-superficie animate-pulse">
      <div className="h-6 w-1/4 bg-superficie-elevada rounded-lg mb-2" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 w-full bg-superficie-elevada/60 rounded-lg" />
      ))}
    </div>
  );
}
