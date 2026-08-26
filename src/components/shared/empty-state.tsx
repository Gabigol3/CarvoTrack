import { LucideIcon, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 lg:p-12 text-center rounded-2xl border border-madeira/50 bg-superficie ${className}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-superficie-elevada border border-madeira text-texto-secundario mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-texto mb-1">{title}</h3>
      <p className="text-sm text-texto-secundario max-w-sm mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="bg-brasa hover:bg-brasa/90 text-white font-medium">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
