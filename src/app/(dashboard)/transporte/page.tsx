"use client";

import { useState, useEffect, useMemo } from "react";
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
  Scale,
  FileText,
  Printer,
  ShieldCheck,
  ArrowUpDown,
  Phone,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";
import {
  getTransportsAction,
  createTransportAction,
  recordWeighingTicketAction,
  recordProofOfDeliveryAction,
  deleteTransportAction,
  TransportDTO,
} from "@/actions/transport";
import { ServerPagination } from "@/components/shared/pagination";

export default function TransportePage() {
  const [fleet, setFleet] = useState<TransportDTO[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(true);

  // Filtros e Ordenação
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"date" | "weight" | "status">("date");

  // Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWeighingModalOpen, setIsWeighingModalOpen] = useState(false);
  const [isPodModalOpen, setIsPodModalOpen] = useState(false);
  const [selectedMdfeTrip, setSelectedMdfeTrip] = useState<TransportDTO | null>(null);

  // Form State Nova Viagem
  const [isSavingTrip, setIsSavingTrip] = useState(false);
  const [form, setForm] = useState({
    plate: "",
    driver: "",
    driverPhone: "",
    carrierName: "TransCarvão Logística Ltda",
    cargoType: "Carvão Vegetal Siderúrgico Granel",
    weightTons: "",
    origin: "Planta Principal CarvoTrack — Silo 01",
    destination: "",
    dofNumber: "",
  });

  // Form State Balança Rodoviária
  const [weighingTripId, setWeighingTripId] = useState("");
  const [tareWeightKg, setTareWeightKg] = useState("");
  const [grossWeightKg, setGrossWeightKg] = useState("");
  const [weighingOperator, setWeighingOperator] = useState("Operador de Balança");
  const [isSavingWeighing, setIsSavingWeighing] = useState(false);
  const [issuedTicket, setIssuedTicket] = useState<{ number: string; netKg: number } | null>(null);

  // Form State Comprovante de Entrega (POD)
  const [podTripId, setPodTripId] = useState("");
  const [podReceiver, setPodReceiver] = useState("");
  const [podDocument, setPodDocument] = useState("");
  const [podNotes, setPodNotes] = useState("");
  const [isSavingPod, setIsSavingPod] = useState(false);

  const loadData = async () => {
    setIsLoadingDb(true);
    try {
      const dbTrips = await getTransportsAction();
      if (dbTrips && dbTrips.length > 0) {
        setFleet(dbTrips);
        if (!weighingTripId) setWeighingTripId(dbTrips[0].id);
        if (!podTripId) setPodTripId(dbTrips[0].id);
      }
    } catch (err) {
      console.error("Erro ao carregar frotas do banco:", err);
      showToast("Falha ao sincronizar transportes do banco de dados.", "error");
    } finally {
      setIsLoadingDb(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalInTransitTons = fleet
    .filter((f) => f.status === "transit")
    .reduce((acc, f) => acc + f.weightTons, 0);
  const activeTrips = fleet.filter((f) => f.status !== "completed").length;

  const filteredAndSortedFleet = useMemo(() => {
    let result = fleet.filter((item) => {
      const matchesSearch =
        item.code.toLowerCase().includes(search.toLowerCase()) ||
        item.plate.toLowerCase().includes(search.toLowerCase()) ||
        item.driver.toLowerCase().includes(search.toLowerCase()) ||
        item.destination.toLowerCase().includes(search.toLowerCase()) ||
        (item.mdfeKey && item.mdfeKey.toLowerCase().includes(search.toLowerCase()));
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "weight") return b.weightTons - a.weightTons;
      if (sortBy === "status") {
        const order = { transit: 1, loading: 2, unloading: 3, completed: 4 };
        return order[a.status] - order[b.status];
      }
      return 0; // default por data desc
    });
  }, [fleet, search, statusFilter, sortBy]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const paginatedFleet = filteredAndSortedFleet.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Criar Viagem / CT-e / MDF-e
  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.plate || !form.driver || !form.destination || !form.weightTons) {
      showToast("Preencha todos os campos obrigatórios.", "warning");
      return;
    }

    setIsSavingTrip(true);
    try {
      const res = await createTransportAction({
        placaVeiculo: form.plate.toUpperCase().trim(),
        nomeMotorista: form.driver.trim(),
        motoristaTelefone: form.driverPhone.trim(),
        transportadora: form.carrierName.trim(),
        tipoCarga: form.cargoType,
        pesoLiquidoKg: Number(form.weightTons) * 1000,
        destinoCliente: form.destination.trim(),
        dofNumber: form.dofNumber.trim(),
      });

      if (res.success) {
        showToast("Ordem de Carga, CT-e e MDF-e emitidos no banco com sucesso!", "success");
        setIsModalOpen(false);
        setForm({
          plate: "",
          driver: "",
          driverPhone: "",
          carrierName: "TransCarvão Logística Ltda",
          cargoType: "Carvão Vegetal Siderúrgico Granel",
          weightTons: "",
          origin: "Planta Principal CarvoTrack — Silo 01",
          destination: "",
          dofNumber: "",
        });
        await loadData();
      } else {
        showToast(res.error || "Erro ao emitir ordem de transporte.", "error");
      }
    } catch {
      showToast("Falha de conexão ao salvar transporte.", "error");
    } finally {
      setIsSavingTrip(false);
    }
  };

  // Balança Rodoviária: Pesagem de Tara e Bruto
  const handleRecordWeighing = async (e: React.FormEvent) => {
    e.preventDefault();
    const tare = Number(tareWeightKg);
    const gross = Number(grossWeightKg);

    if (!tare || !gross || gross <= tare) {
      showToast("Peso Bruto deve ser estritamente maior que a Tara.", "warning");
      return;
    }

    setIsSavingWeighing(true);
    try {
      const res = await recordWeighingTicketAction({
        transportId: weighingTripId,
        tareWeightKg: tare,
        grossWeightKg: gross,
        operator: weighingOperator.trim() || "Operador de Balança",
      });

      if (res.success && res.ticketNumber && res.netWeightKg) {
        setIssuedTicket({ number: res.ticketNumber, netKg: res.netWeightKg });
        showToast(`Ticket de Balança ${res.ticketNumber} gerado: ${(res.netWeightKg / 1000).toFixed(2)}t líquidas!`, "success");
        await loadData();
      } else {
        showToast(res.error || "Erro ao gravar pesagem.", "error");
      }
    } catch {
      showToast("Falha de rede ao registrar balança.", "error");
    } finally {
      setIsSavingWeighing(false);
    }
  };

  // Baixa de Entrega (POD - Proof of Delivery)
  const handleRecordPod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!podReceiver.trim()) {
      showToast("Informe o nome do recebedor na siderúrgica/cliente.", "warning");
      return;
    }

    setIsSavingPod(true);
    try {
      const res = await recordProofOfDeliveryAction({
        transportId: podTripId,
        receiverName: podReceiver.trim(),
        receiverDocument: podDocument.trim() || undefined,
        notes: podNotes.trim() || undefined,
      });

      if (res.success) {
        showToast("Comprovante de entrega (POD) confirmado e viagem concluída!", "success");
        setIsPodModalOpen(false);
        setPodReceiver("");
        setPodDocument("");
        setPodNotes("");
        await loadData();
      } else {
        showToast(res.error || "Erro ao registrar POD.", "error");
      }
    } catch {
      showToast("Falha ao registrar comprovante de entrega.", "error");
    } finally {
      setIsSavingPod(false);
    }
  };

  // Excluir Transporte
  const handleDeleteTrip = async (id: string) => {
    if (!confirm("Deseja realmente remover esta viagem de transporte?")) return;
    try {
      const res = await deleteTransportAction(id);
      if (res.success) {
        showToast("Viagem removida com sucesso.", "success");
        await loadData();
      } else {
        showToast(res.error || "Erro ao excluir.", "error");
      }
    } catch {
      showToast("Falha de rede ao excluir transporte.", "error");
    }
  };

  // Cálculo da pesagem em tempo real
  const calcNetKg = (Number(grossWeightKg) || 0) - (Number(tareWeightKg) || 0);

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Logística, Balança & Frotas"
          description="Pesagem rodoviária (Tara/Bruto), emissão de MDF-e fiscal e rastreamento satelital de cargas de carvão."
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              if (fleet.length > 0 && !weighingTripId) setWeighingTripId(fleet[0].id);
              setIssuedTicket(null);
              setIsWeighingModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira hover:bg-superficie-elevada text-texto font-semibold text-xs shadow-sm transition-all"
          >
            <Scale className="w-4 h-4 text-amber-400" />
            Pesagem Balança
          </button>

          <button
            onClick={() => {
              if (fleet.length > 0 && !podTripId) setPodTripId(fleet[0].id);
              setIsPodModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira hover:bg-superficie-elevada text-texto font-semibold text-xs shadow-sm transition-all"
          >
            <CheckCircle2 className="w-4 h-4 text-verde-ambiental" />
            Baixar Entrega (POD)
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brasa text-white font-bold text-xs shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Emitir Ordem de Carga (MDF-e)
          </button>
        </div>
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
            <span className="text-3xl font-black text-verde-ambiental">98.4%</span>
            <span className="text-xs text-texto-secundario">dentro do prazo</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Média com tolerância SEFAZ</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Conformidade Fiscal</span>
            <ShieldCheck className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-verde-ambiental">100%</span>
            <span className="text-xs text-texto-secundario">MDF-e + DOF</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Todas as carretas com manifesto ativo</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Telemetria GPS 4G</span>
            <Navigation className="w-5 h-5 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-sky-400">Ativo</span>
            <span className="text-xs text-texto-secundario">Webhook Conectado</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Ping a cada 60s via satélite</span>
        </div>
      </div>

      {/* Filter, Search and Sorting */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                  ? "bg-brasa text-white font-bold shadow-sm"
                  : "bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Ordenação */}
          <div className="flex items-center gap-2 bg-superficie border border-madeira/50 rounded-xl px-3 py-2 text-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-texto-secundario" />
            <span className="text-texto-secundario">Ordenar:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-texto font-medium focus:outline-none cursor-pointer"
            >
              <option value="date" className="bg-superficie text-texto">Mais Recentes</option>
              <option value="weight" className="bg-superficie text-texto">Maior Peso (t)</option>
              <option value="status" className="bg-superficie text-texto">Status / Prioridade</option>
            </select>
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
      </div>

      {/* Fleet Cards */}
      {paginatedFleet.length > 0 ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {paginatedFleet.map((trip) => {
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
                            <span className="px-2 py-0.5 rounded-md bg-superficie-elevada border border-madeira/50 text-[10px] font-mono font-bold text-texto">
                              {trip.plate}
                            </span>
                          </div>
                          <p className="text-xs text-texto-secundario mt-0.5 font-medium">{trip.cargoType}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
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
                        <button
                          onClick={() => handleDeleteTrip(trip.id)}
                          title="Excluir viagem"
                          className="text-texto-secundario hover:text-red-400 p-1 rounded-lg hover:bg-superficie-elevada transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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

                    {/* Dados de Balança e Pesagem */}
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-superficie-elevada/30 border border-madeira/20 text-[11px] mb-3">
                      <div>
                        <span className="text-texto-secundario block">Tara Caminhão:</span>
                        <span className="font-semibold text-texto">{(trip.tareWeightKg / 1000).toFixed(1)} t</span>
                      </div>
                      <div>
                        <span className="text-texto-secundario block">Peso Bruto:</span>
                        <span className="font-semibold text-texto">{(trip.grossWeightKg / 1000).toFixed(1)} t</span>
                      </div>
                      <div>
                        <span className="text-texto-secundario block">Peso Líquido:</span>
                        <span className="font-bold text-verde-ambiental">{(trip.netWeightKg / 1000).toFixed(1)} t</span>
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

                    <div className="flex items-center justify-between text-xs text-texto-secundario pt-1">
                      <span>Último ponto: <strong className="text-texto">{trip.lastCheckpoint}</strong></span>
                      <span className="font-bold text-texto">{trip.weightTons} t carregadas</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-madeira/30 flex items-center justify-between text-[11px] text-texto-secundario">
                    <div className="flex items-center gap-1.5">
                      <span>Motorista: <strong className="text-texto">{trip.driver}</strong></span>
                      <span className="text-texto-secundario font-mono">({trip.driverPhone})</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setSelectedMdfeTrip(trip)}
                        className="text-brasa font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" /> DAMDFE / Fiscal
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Paginação de Transporte */}
          <ServerPagination
            currentPage={currentPage}
            totalPages={Math.ceil(filteredAndSortedFleet.length / pageSize) || 1}
            totalItems={filteredAndSortedFleet.length}
            pageSize={pageSize}
            onPageChange={(p) => setCurrentPage(p)}
            onPageSizeChange={(ps) => {
              setPageSize(ps);
              setCurrentPage(1);
            }}
            pageSizeOptions={[6, 12, 24]}
          />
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

      {/* Modal 1: Emitir Ordem de Carga (CT-e / MDF-e) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-brasa" />
                  <h3 className="text-lg font-bold text-texto">Emitir Ordem de Carga & MDF-e</h3>
                </div>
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
                      Placa do Cavalo Mecânico *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.plate}
                      onChange={(e) => setForm({ ...form, plate: e.target.value })}
                      placeholder="Ex: RKM-4E29"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Carga Estimada (t) *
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Nome do Motorista *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.driver}
                      onChange={(e) => setForm({ ...form, driver: e.target.value })}
                      placeholder="Ex: Sebastião Lima"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      WhatsApp / Telefone
                    </label>
                    <input
                      type="text"
                      value={form.driverPhone}
                      onChange={(e) => setForm({ ...form, driverPhone: e.target.value })}
                      placeholder="(38) 99874-2104"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Transportadora Contratada
                  </label>
                  <input
                    type="text"
                    value={form.carrierName}
                    onChange={(e) => setForm({ ...form, carrierName: e.target.value })}
                    placeholder="Ex: TransCarvão Logística Ltda"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Destino / Siderúrgica / Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    placeholder="Ex: Siderúrgica Gerdau — Barão de Cocais/MG"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Tipo de Carga
                    </label>
                    <select
                      value={form.cargoType}
                      onChange={(e) => setForm({ ...form, cargoType: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    >
                      <option value="Carvão Vegetal Siderúrgico Granel">Carvão Vegetal Siderúrgico Granel</option>
                      <option value="Carvão Premium Ensacado 5kg">Carvão Premium Ensacado 5kg</option>
                      <option value="Finos de Peneira / Briquetagem">Finos de Peneira / Briquetagem</option>
                      <option value="Biomassa / Cavaco de Madeira">Biomassa / Cavaco de Madeira</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Documento Florestal (DOF)
                    </label>
                    <input
                      type="text"
                      value={form.dofNumber}
                      onChange={(e) => setForm({ ...form, dofNumber: e.target.value })}
                      placeholder="Ex: DOF-IBAMA-2026/009181"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    />
                  </div>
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
                    disabled={isSavingTrip}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-white hover:bg-brasa/90 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSavingTrip ? "Emitindo..." : "Autorizar MDF-e e Despacho"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 2: Pesagem na Balança Rodoviária */}
      <AnimatePresence>
        {isWeighingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-bold text-texto">Pesagem de Balança Rodoviária</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsWeighingModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleRecordWeighing} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Veículo / Viagem</label>
                  <select
                    value={weighingTripId}
                    onChange={(e) => setWeighingTripId(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  >
                    {fleet.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.plate} — {t.driver} ({t.destination})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">1ª Pesagem: Tara (kg)</label>
                    <input
                      type="number"
                      required
                      min="1000"
                      value={tareWeightKg}
                      onChange={(e) => setTareWeightKg(e.target.value)}
                      placeholder="Ex: 14500"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                    <span className="text-[10px] text-texto-secundario">Caminhão vazio na entrada</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">2ª Pesagem: Peso Bruto (kg)</label>
                    <input
                      type="number"
                      required
                      min="1000"
                      value={grossWeightKg}
                      onChange={(e) => setGrossWeightKg(e.target.value)}
                      placeholder="Ex: 41800"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                    <span className="text-[10px] text-texto-secundario">Caminhão carregado na saída</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Operador da Balança</label>
                  <input
                    type="text"
                    value={weighingOperator}
                    onChange={(e) => setWeighingOperator(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                {/* Cálculo em Tempo Real */}
                {calcNetKg > 0 && (
                  <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/40 text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-texto-secundario">Peso Líquido Calculado:</span>
                      <span className="text-base font-black text-verde-ambiental">
                        {(calcNetKg / 1000).toFixed(2)} toneladas ({calcNetKg.toLocaleString("pt-BR")} kg)
                      </span>
                    </div>
                  </div>
                )}

                {/* Ticket Gerado */}
                {issuedTicket && (
                  <div className="p-4 rounded-xl bg-verde-ambiental/10 border border-verde-ambiental/30 text-xs text-verde-ambiental flex items-center justify-between">
                    <div>
                      <span className="font-bold block">{issuedTicket.number} Emitido!</span>
                      <span>{(issuedTicket.netKg / 1000).toFixed(2)} t registradas no pedido</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3 py-1.5 rounded-lg bg-verde-ambiental text-black font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Imprimir Ticket
                    </button>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsWeighingModalOpen(false)}
                    className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingWeighing}
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-xl text-xs shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSavingWeighing ? "Gravando Balança..." : "Emitir Ticket de Balança"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 3: Comprovante de Entrega Digital (POD) */}
      <AnimatePresence>
        {isPodModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-verde-ambiental" />
                  <h3 className="text-lg font-bold text-texto">Comprovante de Entrega (POD)</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPodModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleRecordPod} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Carga a Finalizar</label>
                  <select
                    value={podTripId}
                    onChange={(e) => setPodTripId(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  >
                    {fleet.filter(t => t.status !== "completed").map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.plate} — {t.driver} ({t.destination})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Recebedor na Usina *</label>
                    <input
                      type="text"
                      required
                      value={podReceiver}
                      onChange={(e) => setPodReceiver(e.target.value)}
                      placeholder="Ex: Geraldo Encarregado de Pátio"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Documento / Matrícula</label>
                    <input
                      type="text"
                      value={podDocument}
                      onChange={(e) => setPodDocument(e.target.value)}
                      placeholder="Ex: RG 14.892.102 / Matrícula 8192"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Observações da Descarga</label>
                  <textarea
                    rows={3}
                    value={podNotes}
                    onChange={(e) => setPodNotes(e.target.value)}
                    placeholder="Ex: Carga conferida visualmente sem tico excessivo, umidade dentro do padrão contratual."
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsPodModalOpen(false)}
                    className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPod}
                    className="px-5 py-2 bg-verde-ambiental text-black font-bold rounded-xl text-xs shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSavingPod ? "Concluindo..." : "Confirmar Descarga (POD)"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 4: DAMDFE Fiscal & DOF */}
      <AnimatePresence>
        {selectedMdfeTrip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-brasa" />
                  <h3 className="text-lg font-bold text-texto">Documento Fiscal DAMDFE & DOF</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMdfeTrip(null)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/40 space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-madeira/20 pb-2">
                  <span className="font-semibold text-texto">Chave de Acesso SEFAZ (MDF-e):</span>
                  <span className="font-mono text-texto-secundario text-[11px]">{selectedMdfeTrip.mdfeKey}</span>
                </div>
                <div className="flex justify-between items-center border-b border-madeira/20 pb-2">
                  <span className="font-semibold text-texto">Documento Florestal (DOF / IBAMA):</span>
                  <span className="font-mono font-bold text-verde-ambiental">{selectedMdfeTrip.dofNumber}</span>
                </div>
                <div className="flex justify-between items-center border-b border-madeira/20 pb-2">
                  <span className="font-semibold text-texto">Placa do Veículo:</span>
                  <span className="font-mono font-bold text-texto">{selectedMdfeTrip.plate}</span>
                </div>
                <div className="flex justify-between items-center border-b border-madeira/20 pb-2">
                  <span className="font-semibold text-texto">Motorista:</span>
                  <span className="text-texto">{selectedMdfeTrip.driver}</span>
                </div>
                <div className="flex justify-between items-center border-b border-madeira/20 pb-2">
                  <span className="font-semibold text-texto">Transportadora:</span>
                  <span className="text-texto">{selectedMdfeTrip.carrierName}</span>
                </div>
                <div className="flex justify-between items-center border-b border-madeira/20 pb-2">
                  <span className="font-semibold text-texto">Origem / Carvoaria:</span>
                  <span className="text-texto">{selectedMdfeTrip.origin}</span>
                </div>
                <div className="flex justify-between items-center border-b border-madeira/20 pb-2">
                  <span className="font-semibold text-texto">Destino / Cliente:</span>
                  <span className="text-texto">{selectedMdfeTrip.destination}</span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="font-bold text-texto">Peso Líquido Aferido:</span>
                  <span className="font-bold text-base text-brasa">{selectedMdfeTrip.weightTons} toneladas</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-superficie-elevada border border-madeira text-texto rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-madeira/30 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-texto-secundario" /> Imprimir DAMDFE
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMdfeTrip(null)}
                  className="px-4 py-2 bg-brasa text-white rounded-xl text-xs font-bold hover:bg-brasa/90 cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

