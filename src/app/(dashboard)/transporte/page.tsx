"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Truck,
  Plus,
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  Navigation,
  X,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";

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

const INITIAL_FLEET: FleetVehicle[] = [
  {
    id: "trip-1",
    code: "CTE-2026-089",
    plate: "ABC-4D89",
    driver: "Marcos Vinicius",
    driverPhone: "(38) 99876-1234",
    cargoType: "Carvão Granel (Siderurgia)",
    weightTons: 28.5,
    origin: "Planta Principal - Silo A1",
    destination: "Siderúrgica Gerdau - Ouro Branco/MG",
    status: "transit",
    eta: "Hoje, 14:30",
    progressPercent: 65,
    lastCheckpoint: "Posto BR-040 km 420 (Curvelo)",
  },
  {
    id: "trip-2",
    code: "CTE-2026-090",
    plate: "XYZ-9E12",
    driver: "Antônio Ferreira",
    driverPhone: "(31) 98765-4321",
    cargoType: "Carvão Ensacado 20kg",
    weightTons: 16.0,
    origin: "Galpão de Expedição B",
    destination: "Centro de Distribuição BH",
    status: "loading",
    eta: "Hoje, 17:00",
    progressPercent: 15,
    lastCheckpoint: "Pátio da Usina (Pesagem)",
  },
  {
    id: "trip-3",
    code: "CTE-2026-087",
    plate: "KML-3A45",
    driver: "José Carlos",
    driverPhone: "(38) 99112-2334",
    cargoType: "Finos de Carvão",
    weightTons: 22.0,
    origin: "Pátio Coberto C3",
    destination: "Fábrica de Briquetes - Sete Lagoas/MG",
    status: "completed",
    eta: "Ontem, 18:15",
    progressPercent: 100,
    lastCheckpoint: "Entrega Concluída (Recebimento)",
  },
];

export default function TransportePage() {
  const [fleet, setFleet] = useState<FleetVehicle[]>(() => {
    if (typeof window === "undefined") return INITIAL_FLEET;
    try {
      const stored = localStorage.getItem("carvotrack_fleet_trips");
      return stored ? JSON.parse(stored) : INITIAL_FLEET;
    } catch {
      return INITIAL_FLEET;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State for new CTE
  const [form, setForm] = useState({
    plate: "",
    driver: "",
    driverPhone: "",
    cargoType: "Carvão Vegetal Granel",
    weightTons: "",
    origin: "Planta Principal - Silo A1",
    destination: "",
  });

  const totalInTransitTons = fleet
    .filter((f) => f.status === "transit")
    .reduce((acc, f) => acc + f.weightTons, 0);
  const activeTrips = fleet.filter((f) => f.status !== "completed").length;

  const filteredFleet = fleet.filter((item) => {
    const matchesSearch =
      item.code.toLowerCase().includes(search.toLowerCase()) ||
      item.plate.toLowerCase().includes(search.toLowerCase()) ||
      item.driver.toLowerCase().includes(search.toLowerCase()) ||
      item.destination.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.plate || !form.driver || !form.destination || !form.weightTons) {
      showToast("Preencha todos os campos obrigatórios.", "warning");
      return;
    }

    const newTrip: FleetVehicle = {
      id: `trip_${Date.now()}`,
      code: `CTE-2026-${Math.floor(Math.random() * 900) + 100}`,
      plate: form.plate.toUpperCase().trim(),
      driver: form.driver.trim(),
      driverPhone: form.driverPhone.trim() || "(31) 99999-0000",
      cargoType: form.cargoType,
      weightTons: Number(form.weightTons),
      origin: form.origin,
      destination: form.destination.trim(),
      status: "loading",
      eta: "Previsão: 4 horas",
      progressPercent: 10,
      lastCheckpoint: "Pátio da Usina (Carregamento)",
    };

    const updated = [newTrip, ...fleet];
    setFleet(updated);
    try {
      localStorage.setItem("carvotrack_fleet_trips", JSON.stringify(updated));
    } catch {
      // ignore
    }

    setIsModalOpen(false);
    setForm({
      plate: "",
      driver: "",
      driverPhone: "",
      cargoType: "Carvão Vegetal Granel",
      weightTons: "",
      origin: "Planta Principal - Silo A1",
      destination: "",
    });
    showToast(`Ordem de carga ${newTrip.code} emitida com sucesso!`, "success");
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Logística & Frota de Transporte"
          description="Rastreamento de carretas, transporte de biomassa e expedição de carvão para clientes."
        />
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-fundo font-bold text-sm shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Emitir Ordem de Carga (CT-e)
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Carga em Trânsito</span>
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
          <span className="text-xs text-texto-secundario mt-2">Média dos últimos 30 dias</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Tempo Médio de Rota</span>
            <Clock className="w-5 h-5 text-ambar" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">3h 40m</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Raio médio: 140 km</span>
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
          <span className="text-xs text-texto-secundario mt-2">Telemetria e cerca eletrônica</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all", label: "Todas as Viagens" },
            { id: "transit", label: "Em Trânsito" },
            { id: "loading", label: "Carregamento" },
            { id: "completed", label: "Entregues" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setStatusFilter(cat.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                statusFilter === cat.id
                  ? "bg-brasa text-fundo font-bold shadow-sm"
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
      {filteredFleet.length > 0 ? (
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
                      {trip.status === "transit" ? "Em Trânsito" : trip.status === "loading" ? "Carregando" : "Entregue"}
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
                    <span>Último ponto: <strong className="text-texto">{trip.lastCheckpoint}</strong></span>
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
      ) : (
        <EmptyState
          title="Nenhuma viagem registrada"
          description="Ajuste os filtros ou emita uma nova Ordem de Carga."
          actionLabel="Limpar filtros"
          onAction={() => {
            setSearch("");
            setStatusFilter("all");
          }}
        />
      )}

      {/* Modal Emitir CT-e */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-lg font-bold text-texto">Emitir Ordem de Carga (CT-e)</h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTrip} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Placa do Veículo *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.plate}
                      onChange={(e) => setForm({ ...form, plate: e.target.value })}
                      placeholder="Ex: ABC-1234"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Carga (t) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={form.weightTons}
                      onChange={(e) => setForm({ ...form, weightTons: e.target.value })}
                      placeholder="Ex: 27.5"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Nome do Motorista *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.driver}
                    onChange={(e) => setForm({ ...form, driver: e.target.value })}
                    placeholder="Ex: Marcos Vinicius"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Destino / Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    placeholder="Ex: Siderúrgica Gerdau - Ouro Branco/MG"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Tipo de Carga
                  </label>
                  <select
                    value={form.cargoType}
                    onChange={(e) => setForm({ ...form, cargoType: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  >
                    <option value="Carvão Vegetal Granel">Carvão Vegetal Granel</option>
                    <option value="Carvão Premium Ensacado">Carvão Premium Ensacado</option>
                    <option value="Finos de Carvão">Finos de Carvão</option>
                    <option value="Biomassa / Lenha Verde">Biomassa / Lenha Verde</option>
                  </select>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada hover:bg-superficie cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-fundo hover:bg-brasa/90 shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Emitir CT-e
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
