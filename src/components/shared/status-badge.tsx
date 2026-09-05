import { FurnaceStatus, FURNACE_STATUS_COLORS as SUMMARY_COLORS } from "@/lib/constants";
import { FurnaceOperationalStatus, FURNACE_STATUS_COLORS as OPERATIONAL_COLORS } from "@/types/furnace";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: FurnaceStatus | FurnaceOperationalStatus;
  label: string;
  className?: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, label, className, size = "md" }: StatusBadgeProps) {
  let dotClass = "bg-zinc-500";
  if (status in SUMMARY_COLORS) {
    dotClass = SUMMARY_COLORS[status as FurnaceStatus];
  } else if (status in OPERATIONAL_COLORS) {
    dotClass = OPERATIONAL_COLORS[status as FurnaceOperationalStatus].dot;
  }
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className={cn(
        "rounded-full shrink-0",
        dotClass,
        size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2"
      )} />
      <span className={cn(
        "text-texto-secundario",
        size === "sm" ? "text-xs" : "text-sm font-medium"
      )}>
        {label}
      </span>
    </div>
  );
}
