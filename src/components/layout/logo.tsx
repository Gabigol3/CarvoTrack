import Image from "next/image";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Image
        src="/logo.png"
        alt="CarvoTrack Logo"
        width={32}
        height={32}
        className="w-8 h-8 object-contain"
        priority
      />
      <span className="text-xl font-bold tracking-tight text-texto flex gap-[1px]">
        CARVO<span className="text-brasa">TRACK</span>
      </span>
    </div>
  );
}

