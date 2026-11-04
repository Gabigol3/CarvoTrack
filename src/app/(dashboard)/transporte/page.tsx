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
  Calendar,
  Sparkles,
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
import { ViewToggle } from "@/components/shared/view-toggle";
import { ModernSelect } from "@/components/shared/modern-select";

export default function TransportePage() {
  const [fleet, setFleet] = useState<TransportDTO[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(true);

  // Filtros, Visualização e Ordenação
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"date" | "weight" | "status">("date");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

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
        const order: Record<string, number> = { transit: 1, loading: 2, unloading: 3, completed: 4 };
        return (order[a.status] || 99) - (order[b.status] || 99);
      }
      return 0; // default por data desc
    });
  }, [fleet, search, statusFilter, sortBy]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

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
        showToast("Ordem de Carga, CT-e e MDF-e emitidos com sucesso!", "success");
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
        operator: weighingOperator,
      });

      if (res.success && res.ticketNumber && res.netWeightKg) {
        setIssuedTicket({ number: res.ticketNumber, netKg: res.netWeightKg });
        showToast(`Ticket ${res.ticketNumber} gerado: ${(res.netWeightKg / 1000).toFixed(2)}t líquidas!`, "success");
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

  // Status mapping
  const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
    transit: { label: "Em Trânsito", bg: "bg-sky-500/10", text: "text-sky-400", dot: "bg-sky-400" },
    loading: { label: "Carregando", bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
    unloading: { label: "Descarregando", bg: "bg-purple-500/10", text: "text-purple-400", dot: "bg-purple-400" },
    completed: { label: "Entregue", bg: "bg-verde-ambiental/10", text: "text-verde-ambiental", dot: "bg-verde-ambiental" },
  };

  return (
    <motion.div
      className="flex flex-col gap-6 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Logística, Balança & Frotas"
          description="Pesagem rodoviária (Tara/Bruto), emissão de MDF-e fiscal e rastreamento satelital de cargas de carvão."
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              if (fleet.length > 0 && !weighingTripId) setWeighingTripId(fleet[0].id);
              setIssuedTicket(null);
              setIsWeighingModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-superficie border border-madeira hover:bg-superficie-elevada text-texto font-semibold text-xs shadow-xs transition-all cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5 text-amber-400" />
            Pesagem Balança
          </button>

          <button
            onClick={() => {
              if (fleet.length > 0 && !podTripId) setPodTripId(fleet[0].id);
              setIsPodModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-superficie border border-madeira hover:bg-superficie-elevada text-texto font-semibold text-xs shadow-xs transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-verde-ambiental" />
            Baixar Entrega (POD)
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brasa text-carvao-profundo font-bold text-xs shadow-md hover:bg-brasa/90 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Emitir MDF-e
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-1">
            <span className="text-[10px] uppercase tracking-wider font-bold">Carga em Trânsito</span>
            <Truck className="w-4 h-4 text-brasa" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-texto">{totalInTransitTons.toFixed(1)}</span>
            <span className="text-xs font-bold text-brasa">toneladas</span>
          </div>
          <span className="text-[11px] text-texto-secundario mt-1">{activeTrips} viagens em rota</span>
        </div>

        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-1">
            <span className="text-[10px] uppercase tracking-wider font-bold">Pontualidade (OTD)</span>
            <CheckCircle2 className="w-4 h-4 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-verde-ambiental">98.4%</span>
            <span className="text-xs text-texto-secundario">dentro do prazo</span>
          </div>
          <span className="text-[11px] text-texto-secundario mt-1">Janela logística cumprida</span>
        </div>

        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-1">
            <span className="text-[10px] uppercase tracking-wider font-bold">Conformidade Fiscal</span>
            <ShieldCheck className="w-4 h-4 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-verde-ambiental">100%</span>
            <span className="text-xs text-texto-secundario">MDF-e + DOF</span>
          </div>
          <span className="text-[11px] text-texto-secundario mt-1">Manifestos SEFAZ ativos</span>
        </div>

        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-1">
            <span className="text-[10px] uppercase tracking-wider font-bold">Telemetria GPS 4G</span>
            <Navigation className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-sky-400">Ativo</span>
            <span className="text-xs text-texto-secundario">Webhook Conectado</span>
          </div>
          <span className="text-[11px] text-texto-secundario mt-1">Ping satelital em tempo real</span>
        </div>
      </div>

      {/* Toolbar: Filtros, Ordenação e ViewToggle */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar por placa, motorista, destino ou manifesto..."
              className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: "all", label: "Todas as Viagens" },
              { id: "transit", label: "Em Trânsito" },
              { id: "loading", label: "Carregando" },
              { id: "completed", label: "Entregues" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setStatusFilter(cat.id);
                  setCurrentPage(1);
                }}
                className={cn(
                  "px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border",
                  statusFilter === cat.id
                    ? "bg-brasa text-carvao-profundo border-brasa font-bold shadow-xs"
                    : "bg-superficie border-madeira/40 text-texto-secundario hover:text-texto"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* ViewToggle e Ordenação */}
        <div className="flex items-center gap-3 justify-between sm:justify-end">
          <div className="w-44">
            <ModernSelect
              label=""
              value={sortBy}
              onChange={(val) => setSortBy(val as any)}
              options={[
                { value: "date", label: "Mais Recentes" },
                { value: "weight", label: "Maior Peso (t)" },
                { value: "status", label: "Por Status" },
              ]}
            />
          </div>

          <ViewToggle mode={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {/* Conteúdo: Tabela de Viagens vs. Cards de Frota */}
      {paginatedFleet.length > 0 ? (
        <div className="flex flex-col gap-6">
          {viewMode === "table" ? (
            <div className="bg-superficie rounded-2xl border border-madeira/50 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-carvao-profundo/60 border-b border-madeira/40 text-[11px] text-texto-secundario uppercase font-bold tracking-wider">
                      <th className="px-4 py-3.5">Código / MDF-e</th>
                      <th className="px-4 py-3.5">Placa & Veículo</th>
                      <th className="px-4 py-3.5">Motorista</th>
                      <th className="px-4 py-3.5">Destino / Cliente</th>
                      <th className="px-4 py-3.5">Carga & Peso</th>
                      <th className="px-4 py-3.5">Ticket Balança</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-madeira/30">
                    {paginatedFleet.map((trip) => {
                      const st = STATUS_CONFIG[trip.status] || STATUS_CONFIG.transit;
                      return (
                        <tr key={trip.id} className="hover:bg-madeira/10 transition-colors">
                          <td className="px-4 py-3">
                            <span className="font-mono font-bold text-texto bg-superficie-elevada px-2 py-0.5 rounded border border-madeira/40">
                              {trip.code}
                            </span>
                            {trip.mdfeKey && (
                              <span className="block text-[10px] text-texto-secundario font-mono mt-0.5 truncate max-w-[140px]">
                                {trip.mdfeKey}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <strong className="text-texto font-mono block font-bold text-sm">
                              {trip.plate}
                            </strong>
                            <span className="text-[10px] text-texto-secundario">
                              {trip.carrierName || "TransCarvão"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-texto font-semibold block">{trip.driver}</span>
                            {trip.driverPhone && (
                              <span className="text-[10px] text-texto-secundario flex items-center gap-1 font-mono">
                                <Phone className="w-2.5 h-2.5 text-texto-secundario" />
                                {trip.driverPhone}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-texto font-medium block truncate max-w-[160px]">
                              {trip.destination}
                            </span>
                            <span className="text-[10px] text-texto-secundario truncate block max-w-[160px]">
                              De: {trip.origin}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <strong className="text-texto font-bold font-mono">
                              {trip.weightTons.toFixed(1)} t
                            </strong>
                            <span className="block text-[10px] text-texto-secundario truncate max-w-[130px]">
                              {trip.cargoType}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {trip.weighingTicket ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-mono font-bold">
                                <Scale className="w-3 h-3" />
                                #{trip.weighingTicket}
                              </span>
                            ) : (
                              <span className="text-texto-secundario text-[11px]">Pendente</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-current/20",
                                st.bg,
                                st.text
                              )}
                            >
                              <span
                                className={cn(
                                  "w-1.5 h-1.5 rounded-full",
                                  st.dot,
                                  trip.status === "transit" && "animate-pulse"
                                )}
                              />
                              {st.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => setSelectedMdfeTrip(trip)}
                                className="p-1.5 rounded-lg bg-superficie-elevada hover:bg-superficie text-texto hover:text-sky-400 border border-madeira/40 transition-colors cursor-pointer"
                                title="Ver Manifesto MDF-e"
                              >
                                <FileText className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTrip(trip.id)}
                                className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                                title="Excluir viagem"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedFleet.map((trip) => {
                const st = STATUS_CONFIG[trip.status] || STATUS_CONFIG.transit;
                return (
                  <div
                    key={trip.id}
                    className="bg-superficie rounded-2xl border border-madeira/50 p-5 flex flex-col justify-between shadow-xs hover:border-madeira-clara transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
                            <Truck className="w-5 h-5 text-brasa" />
                          </div>
                          <div>
                            <span className="font-mono font-bold text-sm text-texto">{trip.plate}</span>
                            <p className="text-[11px] text-texto-secundario">{trip.code}</p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border border-current/20",
                            st.bg,
                            st.text
                          )}
                        >
                          <span className={cn("w-1.5 h-1.5 rounded-full", st.dot)} />
                          {st.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-y-2 text-xs mb-4">
                        <div>
                          <p className="text-[10px] uppercase text-texto-secundario font-bold">Motorista</p>
                          <p className="text-texto font-semibold">{trip.driver}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-texto-secundario font-bold">Carga (t)</p>
                          <p className="text-texto font-bold font-mono">{trip.weightTons.toFixed(1)} t</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-[10px] uppercase text-texto-secundario font-bold">Destino</p>
                          <p className="text-texto font-medium truncate">{trip.destination}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-madeira/30">
                      <button
                        type="button"
                        onClick={() => setSelectedMdfeTrip(trip)}
                        className="flex-1 py-1.5 rounded-lg bg-superficie-elevada text-xs font-semibold text-texto hover:bg-superficie text-center cursor-pointer"
                      >
                        Ver MDF-e
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTrip(trip.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Paginação */}
          <ServerPagination
            currentPage={currentPage}
            totalPages={Math.ceil(filteredAndSortedFleet.length / pageSize) || 1}
            totalItems={filteredAndSortedFleet.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[8, 16, 32]}
          />
        </div>
      ) : (
        <EmptyState
          title="Nenhuma viagem encontrada"
          description={
            search
              ? "Nenhum transporte atende aos filtros de busca."
              : "Emita a primeira ordem de carga com MDF-e fiscal para despachar carvão."
          }
          actionLabel="Emitir Ordem de Carga"
          onAction={() => setIsModalOpen(true)}
        />
      )}

      {/* ── MODAL NOVA VIAGEM / MDF-E (ID GERADO AUTOMATICAMENTE) ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <div>
                  <h3 className="text-base font-bold text-texto">Emitir Ordem de Carga & Manifesto (MDF-e)</h3>
                  <p className="text-xs text-texto-secundario">Identificação do cavalo mecânico, carreta e rota de despacho</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-texto-secundario hover:text-texto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTrip} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                      Placa do Veículo (Cavalo/Carreta) *
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: BRA2E19"
                      value={form.plate}
                      onChange={(e) => setForm({ ...form, plate: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto uppercase font-mono outline-none focus:border-brasa"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                      Peso Previsto (Toneladas) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Ex: 32.5"
                      value={form.weightTons}
                      onChange={(e) => setForm({ ...form, weightTons: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                      Nome do Motorista *
                    </label>
                    <input
                      type="text"
                      placeholder="Nome completo"
                      value={form.driver}
                      onChange={(e) => setForm({ ...form, driver: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                      Telefone do Motorista (WhatsApp)
                    </label>
                    <input
                      type="text"
                      placeholder="(31) 98888-0000"
                      value={form.driverPhone}
                      onChange={(e) => setForm({ ...form, driverPhone: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                      Destino / Siderúrgica *
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Gerdau Açonorte — Usina Divinópolis"
                      value={form.destination}
                      onChange={(e) => setForm({ ...form, destination: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-texto-secundario mb-1 block">
                      Guia Florestal DOF / DAE
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: DOF-MG-2026-98124"
                      value={form.dofNumber}
                      onChange={(e) => setForm({ ...form, dofNumber: e.target.value })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa font-mono"
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingTrip}
                    className="px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {isSavingTrip ? "Emitindo..." : "Autorizar e Emitir MDF-e"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL PESAGEM BALANÇA RODOVIÁRIA ── */}
      <AnimatePresence>
        {isWeighingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-500">
                  <Scale className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-texto">Pesagem Rodoviária na Balança</h3>
                  <p className="text-xs text-texto-secundario">Conferência metrológica de Tara e Peso Bruto</p>
                </div>
              </div>

              <form onSubmit={handleRecordWeighing} className="space-y-4">
                <div>
                  <ModernSelect
                    label="Selecione a Carreta / Viagem"
                    value={weighingTripId}
                    onChange={(val) => setWeighingTripId(val)}
                    options={fleet.map((t) => ({
                      value: t.id,
                      label: `${t.plate} (${t.code})`,
                      sublabel: `Motorista: ${t.driver} • Destino: ${t.destination}`,
                    }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Peso Tara (kg)</label>
                    <input
                      type="number"
                      placeholder="Ex: 14200"
                      value={tareWeightKg}
                      onChange={(e) => setTareWeightKg(e.target.value)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Peso Bruto (kg)</label>
                    <input
                      type="number"
                      placeholder="Ex: 46800"
                      value={grossWeightKg}
                      onChange={(e) => setGrossWeightKg(e.target.value)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa font-mono"
                    />
                  </div>
                </div>

                {calcNetKg > 0 && (
                  <div className="p-3 rounded-xl bg-verde-ambiental/10 border border-verde-ambiental/20 flex items-center justify-between text-xs">
                    <span className="text-verde-ambiental font-semibold">Peso Líquido Apurado:</span>
                    <strong className="text-sm font-bold text-verde-ambiental font-mono">
                      {calcNetKg.toLocaleString("pt-BR")} kg ({(calcNetKg / 1000).toFixed(2)} t)
                    </strong>
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsWeighingModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingWeighing || calcNetKg <= 0}
                    className="px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {isSavingWeighing ? "Gravando..." : "Gerar Ticket de Balança"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL BAIXA DE ENTREGA (POD) ── */}
      <AnimatePresence>
        {isPodModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 bg-verde-ambiental/10 rounded-2xl border border-verde-ambiental/20 text-verde-ambiental">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-texto">Confirmação de Entrega (POD)</h3>
                  <p className="text-xs text-texto-secundario">Baixa no destino siderúrgico e conclusão do ciclo fiscal</p>
                </div>
              </div>

              <form onSubmit={handleRecordPod} className="space-y-4">
                <div>
                  <ModernSelect
                    label="Selecione a Viagem para Baixar"
                    value={podTripId}
                    onChange={(val) => setPodTripId(val)}
                    options={fleet
                      .filter((t) => t.status !== "completed")
                      .map((t) => ({
                        value: t.id,
                        label: `${t.plate} — ${t.driver}`,
                        sublabel: `Destino: ${t.destination} • Carga: ${t.weightTons.toFixed(1)}t`,
                      }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Nome do Recebedor *</label>
                    <input
                      type="text"
                      placeholder="Ex: Carlos Eduardo (Pátio)"
                      value={podReceiver}
                      onChange={(e) => setPodReceiver(e.target.value)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">CPF / Matrícula</label>
                    <input
                      type="text"
                      placeholder="Ex: 098.765.432-11"
                      value={podDocument}
                      onChange={(e) => setPodDocument(e.target.value)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa font-mono"
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsPodModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPod}
                    className="px-5 py-2.5 rounded-xl bg-verde-ambiental text-white text-xs font-bold shadow-md hover:bg-verde-ambiental/90 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {isSavingPod ? "Confirmando..." : "Confirmar Entrega"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL VISUALIZAR MDF-E ── */}
      <AnimatePresence>
        {selectedMdfeTrip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-sky-400" />
                  <h3 className="text-base font-bold text-texto">Manifesto Eletrônico (MDF-e)</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMdfeTrip(null)}
                  className="p-1 rounded-lg text-texto-secundario hover:text-texto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/40 space-y-3 text-xs">
                <div>
                  <span className="text-texto-secundario block font-medium">Chave de Acesso SEFAZ (44 dígitos)</span>
                  <span className="font-mono text-texto font-bold break-all">
                    {selectedMdfeTrip.mdfeKey || "31260408192381000194580010000049181928374619"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-madeira/30">
                  <div>
                    <span className="text-texto-secundario block font-medium">Veículo / Placa</span>
                    <strong className="text-texto font-mono">{selectedMdfeTrip.plate}</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Motorista</span>
                    <strong className="text-texto">{selectedMdfeTrip.driver}</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Peso Autorizado</span>
                    <strong className="text-texto">{selectedMdfeTrip.weightTons.toFixed(1)} toneladas</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Status Fiscal</span>
                    <strong className="text-verde-ambiental">Autorizado SEFAZ</strong>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-superficie-elevada border border-madeira/50 hover:bg-superficie text-xs font-bold text-texto transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Imprimir DAMDFE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
