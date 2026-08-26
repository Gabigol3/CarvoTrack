"use client";

import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { FurnaceMap } from "@/components/map/furnace-map";
import { FURNACE_STATUS_COLORS, FURNACE_STATUS_LABELS } from "@/types/furnace";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function MapaPage() {
  const { furnaces } = useData();

  const statusGroups = [
    { key: "carbonization", label: "Carbonização" },
    { key: "cooling", label: "Resfriamento" },
    { key: "drying", label: "Secagem" },
    { key: "loading", label: "Carregando" },
    { key: "available", label: "Disponível" },
    { key: "maintenance", label: "Manutenção" },
    { key: "offline", label: "Offline" },
  ];

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Mapa de Fornos"
        description={`${furnaces.length} fornos distribuídos — visualização geográfica em tempo real`}
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {statusGroups.map(({ key }) => {
          const count = furnaces.filter((f) => f.status === key).length;
          if (count === 0) return null;
          const colors = FURNACE_STATUS_COLORS[key as keyof typeof FURNACE_STATUS_COLORS];
          return (
            <div
              key={key}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border",
                colors.bg,
                colors.text,
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", colors.dot)} />
              {FURNACE_STATUS_LABELS[key as keyof typeof FURNACE_STATUS_LABELS]}
              <span className="opacity-70 font-bold">({count})</span>
            </div>
          );
        })}
      </div>

      {/* Main Map */}
      <FurnaceMap furnaces={furnaces} height="560px" />

      {/* Furnace list below map */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
          Fornos no Mapa
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {furnaces.map((furnace, i) => {
            const colors = FURNACE_STATUS_COLORS[furnace.status];
            return (
              <motion.div
                key={furnace.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
              >
                <Link
                  href={`/fornos/${furnace.id}`}
                  className="group flex items-center gap-3 bg-superficie rounded-xl border border-madeira/50 p-3 hover:border-madeira-clara hover:bg-superficie-elevada/50 transition-all"
                >
                  <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", colors.dot, furnace.status === "carbonization" && "animate-pulse")} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-texto truncate">{furnace.name}</p>
                    <p className="text-[11px] text-texto-secundario truncate">{furnace.location}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={cn("text-xs font-semibold", colors.text)}>{FURNACE_STATUS_LABELS[furnace.status]}</p>
                    {furnace.currentTemperature !== null && (
                      <p className="text-[11px] text-texto-secundario">{furnace.currentTemperature}°C</p>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
