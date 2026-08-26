"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface TimelineEvent {
  id: string;
  title: string;
  description?: string;
  time: string;
  status?: "completed" | "active" | "pending";
  icon?: React.ReactNode;
}

interface TimelineProps {
  events: TimelineEvent[];
  className?: string;
}

export function Timeline({ events, className }: TimelineProps) {
  return (
    <div className={cn("relative flex flex-col gap-0", className)}>
      {events.map((event, index) => (
        <motion.div
          key={event.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: index * 0.06 }}
          className="relative flex gap-4 pb-6 last:pb-0"
        >
          {/* Vertical line */}
          {index < events.length - 1 && (
            <div className="absolute left-[11px] top-7 w-px h-[calc(100%-16px)] bg-madeira/50" />
          )}

          {/* Dot */}
          <div className="relative z-10 flex shrink-0 items-center justify-center">
            {event.icon ? (
              <div
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full border",
                  event.status === "completed"
                    ? "bg-verde-ambiental/20 border-verde-ambiental/40 text-verde-ambiental"
                    : event.status === "active"
                    ? "bg-brasa/20 border-brasa/40 text-brasa"
                    : "bg-superficie-elevada border-madeira/50 text-texto-secundario"
                )}
              >
                {event.icon}
              </div>
            ) : (
              <div
                className={cn(
                  "h-[10px] w-[10px] rounded-full border-2 mt-1.5",
                  event.status === "completed"
                    ? "bg-verde-ambiental border-verde-ambiental"
                    : event.status === "active"
                    ? "bg-brasa border-brasa animate-pulse"
                    : "bg-transparent border-madeira"
                )}
              />
            )}
          </div>

          {/* Content */}
          <div className="flex flex-col gap-0.5 pt-0">
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  "text-sm font-semibold",
                  event.status === "active" ? "text-texto" : "text-texto"
                )}
              >
                {event.title}
              </span>
              <span className="text-[11px] text-texto-secundario">{event.time}</span>
            </div>
            {event.description && (
              <p className="text-xs text-texto-secundario leading-relaxed">
                {event.description}
              </p>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
