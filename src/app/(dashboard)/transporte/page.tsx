"use client";
import { showToast } from "@/lib/toast";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  Truck,
  Plus,
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Fuel,
  ArrowRight,
  Navigation
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FleetVehicle {
  id: string;
  code: string;
  plate: string;
  driver: string;
  driverPhone: string;
  cargoType: string;
  weightTons: number;
  origin: string;
  destination: string;
  status: "transit" | "loading" | "unloading" | "completed";
  eta: string;
  progressPercent: number;
  lastCheckpoint: string;
}

const FLEET: FleetVehicle[] = [
  {
    id: "trip-1",
    code: "TRA-2026-081",
    plate: "RNG-4B92",
    driver: "Marcos VinÃ­cius Silva",
    driverPhone: "(31) 98765-4321",
    cargoType: "CarvÃ£o SiderÃºrgico a Granel",
    weightTons: 32.5,
    origin: "Unidade Matriz (Curvelo/MG)",
    destination: "SiderÃºrgica Minasligas (Pirapora/MG)",
    status: "transit",
    eta: "Hoje Ã s 18:30 (~1h 20m restante)",
    progressPercent: 68,
    lastCheckpoint: "Posto Fiscal BR-135 km 48",
  },
  {
    id: "trip-2",
    code: "TRA-2026-082",
    plate: "GVP-8821",
    driver: "JosÃ© Eduardo Fontes",
    driverPhone: "(38) 99123-8877",
    cargoType: "CarvÃ£o Vegetal Ensacado 15kg",
    weightTons: 15.0,
    origin: "Unidade Matriz (Curvelo/MG)",
    destination: "Distribuidora NorteMinas (Montes Claros/MG)",
    status: "transit",
    eta: "AmanhÃ£ Ã s 07:00",
    progressPercent: 30,
    lastCheckpoint: "Trevo de BocaiÃºva",
  },
  {
    id: "trip-3",
    code: "TRA-2026-083",
    plate: "HLM-3310",
    driver: "AntÃ´nio Carlos Rocha",
    driverPhone: "(31) 99876-1122",
    cargoType: "Toras de Madeira Verde (Eucalipto)",
    weightTons: 45.0,
    origin: "Fazenda SÃ£o JoÃ£o (Curvelo/MG)",
    destination: "PÃ¡tio Central de Fornos",
    status: "loading",
    eta: "Hoje Ã s 16:45",
    progressPercent: 15,
    lastCheckpoint: "Carregamento no TalhÃ£o 04",
  },
  {
    id: "trip-4",
    code: "TRA-2026-080",
    plate: "BRA-9X12",
    driver: "Lucas Peixoto",
    driverPhone: "(31) 98455-6677",
    cargoType: "CarvÃ£o SiderÃºrgico a Granel",
    weightTons: 34.0,
    origin: "Unidade Matriz (Curvelo/MG)",
    destination: "Gerdau AÃ§os Longos (DivinÃ³polis/MG)",
    status: "completed",
    eta: "Entregue hoje Ã s 11:20",
    progressPercent: 100,
    lastCheckpoint: "Descarga e Pesagem ConcluÃ­das",
  },
];

export default function TransportePage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const totalInTransitTons = FLEET.filter(f => f.status === "transit").reduce((acc, f) => acc + f.weightTons, 0);
  const activeTrips = FLEET.filter(f => f.status !== "completed").length;

  const filteredFleet = FLEET.filter((item) => {
    const matchesSearch =
      item.code.toLowerCase().includes(search.toLowerCase()) ||
      item.plate.toLowerCase().includes(search.toLowerCase()) ||
      item.driver.toLowerCase().includes(search.toLowerCase()) ||
      item.destination.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="LogÃ­stica & Frota de Transporte"
          description="Rastreamento de carretas, transporte de biomassa e expediÃ§Ã£o de carvÃ£o para clientes."
        />
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-fundo font-bold text-sm shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all">
          <Plus className="w-4 h-4" />
          Emitir Ordem de Carga (CT-e)
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Carga em TrÃ¢nsito</span>
            <Truck className="w-5 h-5 text-brasa" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">{totalInTransitTons.toFixed(1)}</span>
            <span className="text-lg font-bold text-brasa">toneladas</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">{activeTrips} viagens ativas no momento</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Pontualidade (OTD)</span>
            <CheckCircle2 className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-verde-ambiental">97.8%</span>
            <span className="text-xs text-texto-secundario">dentro do prazo</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">MÃ©dia dos Ãºltimos 30 dias</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Tempo MÃ©dio de Rota</span>
            <Clock className="w-5 h-5 text-ambar" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">3h 40m</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Raio mÃ©dio: 140 km</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Rastreamento Satelital</span>
            <Navigation className="w-5 h-5 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-sky-400">100%</span>
            <span className="text-xs text-texto-secundario">GPS ativo</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Telemetria e cerca eletrÃ´nica</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all", label: "Todas as Viagens" },
            { id: "transit", label: "Em TrÃ¢nsito" },
            { id: "loading", label: "Carregamento" },
            { id: "completed", label: "Entregues" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setStatusFilter(cat.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all",
                statusFilter === cat.id
                  ? "bg-brasa text-fundo"
                  : "bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-texto-secundario" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por placa, motorista ou rota..."
            className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
          />
        </div>
      </div>

      {/* Fleet Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredFleet.map((trip) => {
          return (
            <div
              key={trip.id}
              className="flex flex-col justify-between p-5 rounded-2xl bg-superficie border border-madeira/50 hover:border-madeira-clara transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-brasa">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-texto">{trip.code}</h3>
                        <span className="px-2 py-0.5 rounded-md bg-superficie-elevada border border-madeira/50 text-[10px] font-mono font-bold text-texto-secundario">
                          {trip.plate}
                        </span>
                      </div>
                      <p className="text-xs text-texto-secundario mt-0.5 font-medium">{trip.cargoType}</p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      trip.status === "transit" && "bg-sky-500/10 text-sky-400 border border-sky-500/20",
                      trip.status === "loading" && "bg-ambar/10 text-ambar border border-ambar/20",
                      trip.status === "completed" && "bg-verde-ambiental/10 text-verde-ambiental border border-verde-ambiental/20"
                    )}
                  >
                    {trip.status === "transit" ? "Em TrÃ¢nsito" : trip.status === "loading" ? "Carregando" : "Entregue"}
                  </span>
                </div>

                {/* Route Visual */}
                <div className="bg-superficie-elevada/50 p-3.5 rounded-xl border border-madeira/30 mb-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-texto-secundario shrink-0" />
                    <span className="text-texto-secundario truncate">{trip.origin}</span>
                  </div>
                  <div className="flex items-center gap-2 pl-2">
                    <div className="w-0.5 h-3 bg-madeira/50 ml-1.5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-brasa shrink-0" />
                    <span className="font-bold text-texto truncate">{trip.destination}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5 mb-3">
                  <div className="flex justify-between text-[11px] font-semibold text-texto-secundario">
                    <span>Progresso do Trajeto</span>
                    <span>{trip.progressPercent}%</span>
                  </div>
                  <div className="w-full bg-fundo h-2 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        trip.status === "completed" ? "bg-verde-ambiental" : "bg-brasa"
                      )}
                      style={{ width: `${trip.progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-texto-secundario pt-2">
                  <span>Ãšltimo ponto: <strong className="text-texto">{trip.lastCheckpoint}</strong></span>
                  <span className="font-bold text-texto">{trip.weightTons} t carregadas</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-madeira/30 flex items-center justify-between text-[11px] text-texto-secundario">
                <span>Motorista: <strong className="text-texto">{trip.driver}</strong></span>
                <span className="text-brasa font-bold">{trip.eta}</span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}


