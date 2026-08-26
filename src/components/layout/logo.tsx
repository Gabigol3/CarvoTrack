export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img src="/logo.png" alt="CarvoTrack Logo" className="w-8 h-8 object-contain" />
      <span className="text-xl font-bold tracking-tight text-texto flex gap-[1px]">
        CARVO<span className="text-brasa">TRACK</span>
      </span>
    </div>
  );
}
