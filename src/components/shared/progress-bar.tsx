import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  size?: "sm" | "md";
  color?: string;
}

export function ProgressBar({ value, max = 100, className, size = "md", color }: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  // Auto color based on percentage
  const barColor =
    color ??
    (percentage >= 80
      ? "bg-verde-ambiental"
      : percentage >= 40
      ? "bg-ambar"
      : "bg-brasa");

  return (
    <div
      className={cn(
        "w-full bg-madeira/40 rounded-full overflow-hidden",
        size === "sm" ? "h-1" : "h-1.5",
        className
      )}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-500 ease-out", barColor)}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
